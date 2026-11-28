import { isAxiosError } from 'axios'
import { api } from './api'

export type FuncionamentoEstabelecimento = {
  nome: string
  horarioAbertura: string
  horarioFechamento: string
}

export type NovoAgendamento = {
  profissionalId: string
  servicoId: string
  dataHoraInicio: string
}

export async function buscarFuncionamentoEstabelecimento(estabelecimentoId: string): Promise<FuncionamentoEstabelecimento> {
  const { data } = await api.get<FuncionamentoEstabelecimento>(
    `/estabelecimentos/${encodeURIComponent(estabelecimentoId)}`,
  )
  return data
}

export async function listarHorariosDisponiveis(
  profissionalId: string,
  servicoId: string,
  data: string,
): Promise<string[]> {
  const { data: horarios } = await api.get<string[]>(
    `/profissionais/${encodeURIComponent(profissionalId)}/horarios-disponiveis`,
    { params: { data, servicoId } },
  )
  return horarios.map((horario) => horario.slice(0, 5))
}

export async function criarAgendamento(dados: NovoAgendamento): Promise<void> {
  await api.post('/agendamentos', dados)
}

// Mesmos valores do enum StatusAgendamento do backend
export const STATUS_AGENDAMENTO = {
  PENDENTE: 0,
  CONCLUIDO: 2,
  CANCELADO: 3,
  NAO_COMPARECEU: 4,
} as const

export type StatusAgendamento = (typeof STATUS_AGENDAMENTO)[keyof typeof STATUS_AGENDAMENTO]

export const ROTULOS_STATUS_AGENDAMENTO: Record<StatusAgendamento, string> = {
  [STATUS_AGENDAMENTO.PENDENTE]: 'Pendente',
  [STATUS_AGENDAMENTO.CONCLUIDO]: 'Concluído',
  [STATUS_AGENDAMENTO.CANCELADO]: 'Cancelado',
  [STATUS_AGENDAMENTO.NAO_COMPARECEU]: 'Não compareceu',
}

export const VARIANTES_STATUS_AGENDAMENTO: Record<
  StatusAgendamento,
  'destaque' | 'sucesso' | 'perigo' | 'neutro'
> = {
  [STATUS_AGENDAMENTO.PENDENTE]: 'destaque',
  [STATUS_AGENDAMENTO.CONCLUIDO]: 'sucesso',
  [STATUS_AGENDAMENTO.CANCELADO]: 'perigo',
  [STATUS_AGENDAMENTO.NAO_COMPARECEU]: 'neutro',
}

export type AgendamentoDoCliente = {
  id: string
  status: StatusAgendamento
  dataHoraInicio: string
  dataHoraFim: string
  clienteId: string
  servico: { id: string; nome: string }
  profissional: { id: string; nome: string; sobrenome: string }
  estabelecimento: { id: string; nome: string; fotoAtualizadaEm?: string | null }
}

type AcaoAgendamento = 'carregar' | 'cancelar' | 'naoCompareceu'

export class AgendamentoError extends Error {}

export function podeCancelar(
  status: StatusAgendamento,
  dataHoraInicio: string | Date,
  agora: Date = new Date(),
): boolean {
  return (
    status === STATUS_AGENDAMENTO.PENDENTE &&
    new Date(dataHoraInicio).getTime() > agora.getTime()
  )
}

export function podeMarcarNaoCompareceu(
  status: StatusAgendamento,
  dataHoraInicio: string | Date,
  agora: Date = new Date(),
): boolean {
  if (status !== STATUS_AGENDAMENTO.PENDENTE && status !== STATUS_AGENDAMENTO.CONCLUIDO) return false
  const inicio = new Date(dataHoraInicio)
  const fimDoDia = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate(), 23, 59, 59, 999)
  return agora.getTime() >= inicio.getTime() && agora.getTime() <= fimDoDia.getTime()
}

export async function listarMeusAgendamentos(): Promise<AgendamentoDoCliente[]> {
  try {
    const { data } = await api.get<AgendamentoDoCliente[]>('/agendamentos/meus')
    return data
  } catch (erro) {
    throw erroDeAgendamento(erro, 'carregar')
  }
}

export async function cancelarAgendamento(id: string): Promise<void> {
  try {
    await api.delete(`/agendamentos/${encodeURIComponent(id)}`)
  } catch (erro) {
    throw erroDeAgendamento(erro, 'cancelar')
  }
}

export async function marcarNaoCompareceu(id: string): Promise<void> {
  try {
    await api.post(`/agendamentos/${encodeURIComponent(id)}/nao-compareceu`)
  } catch (erro) {
    throw erroDeAgendamento(erro, 'naoCompareceu')
  }
}

function erroDeAgendamento(erro: unknown, acao: AcaoAgendamento): AgendamentoError {
  if (!isAxiosError(erro) || !erro.response) {
    if (acao === 'naoCompareceu') {
      return new AgendamentoError(
        'Não foi possível registrar o não comparecimento. Verifique sua conexão e tente novamente.',
      )
    }
    return new AgendamentoError(
      `Não foi possível ${acao} o agendamento. Verifique sua conexão e tente novamente.`,
    )
  }

  const { status, data } = erro.response
  const mensagem = typeof data?.message === 'string' ? data.message : ''

  if (acao === 'naoCompareceu') {
    if (status === 409) {
      return new AgendamentoError(
        mensagem || 'Não é possível marcar este atendimento como não compareceu.',
      )
    }
    if (status === 404) return new AgendamentoError('Agendamento não encontrado.')
    if (status === 403) {
      return new AgendamentoError(
        mensagem || 'Você não tem permissão para marcar este atendimento como não compareceu.',
      )
    }
    return new AgendamentoError(
      'Não foi possível registrar o não comparecimento agora. Tente novamente em instantes.',
    )
  }

  if (status === 409) {
    return new AgendamentoError(mensagem || 'Este agendamento não pode mais ser cancelado.')
  }
  if (status === 404) return new AgendamentoError('Agendamento não encontrado.')
  if (status === 403) {
    if (acao === 'cancelar') {
      return new AgendamentoError(mensagem || 'Você não tem permissão para cancelar este agendamento.')
    }
    return new AgendamentoError('Você não tem permissão para acessar este agendamento.')
  }
  return new AgendamentoError(`Não foi possível ${acao} o agendamento agora. Tente novamente em instantes.`)
}

export type ResumoMensal = {
  servicosRealizados: number
  agendamentos: number
  faturamentoEstimado: number
  agendamentosHoje: number
}

export async function buscarResumoMensal(estabelecimentoId: string): Promise<ResumoMensal> {
  const { data } = await api.get<ResumoMensal>(`/agendamentos/resumo/${estabelecimentoId}`)
  return data
}
