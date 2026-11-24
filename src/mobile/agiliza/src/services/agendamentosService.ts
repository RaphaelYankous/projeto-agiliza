import { isAxiosError } from 'axios'
import { api } from './api'

// Mesmos valores do enum StatusAgendamento do backend
export const STATUS_AGENDAMENTO = {
  PENDENTE: 0,
  CONCLUIDO: 2,
  CANCELADO: 3,
  NAO_COMPARECEU: 4,
} as const

export type StatusAgendamento = (typeof STATUS_AGENDAMENTO)[keyof typeof STATUS_AGENDAMENTO]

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

export class AgendamentoError extends Error {}

export async function listarMeusAgendamentos(): Promise<AgendamentoDoCliente[]> {
  try {
    const { data } = await api.get<AgendamentoDoCliente[]>('/agendamentos/meus')
    return data
  } catch (erro) {
    throw erroDeAgendamento(erro)
  }
}

function erroDeAgendamento(erro: unknown): AgendamentoError {
  if (!isAxiosError(erro) || !erro.response) {
    return new AgendamentoError(
      'Não foi possível carregar o agendamento. Verifique sua conexão e tente novamente.',
    )
  }

  const { status } = erro.response
  if (status === 404) return new AgendamentoError('Agendamento não encontrado.')
  if (status === 403) return new AgendamentoError('Você não tem permissão para acessar este agendamento.')
  return new AgendamentoError('Não foi possível carregar o agendamento agora. Tente novamente em instantes.')
}
