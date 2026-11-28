import { isAxiosError } from 'axios'
import { api } from './api'
import type { StatusAgendamento } from './agendamentosService'

export type DisponibilidadeDaAgenda = {
  horaInicio: string
  horaFim: string
}

export type BloqueioDaAgenda = {
  id: string
  horaInicio: string | null
  horaFim: string | null
  motivo: string | null
}

export type AgendamentoDaAgenda = {
  id: string
  horaInicio: string
  horaFim: string
  cliente: string
  servico: string
  status: StatusAgendamento
}

export type AgendaDoDia = {
  data: string
  fidelidade?: boolean
  disponibilidades: DisponibilidadeDaAgenda[]
  bloqueios: BloqueioDaAgenda[]
  agendamentos: AgendamentoDaAgenda[]
}

const ERRO_PADRAO = 'Não foi possível acessar a agenda. Tente novamente.'
const ERRO_CONEXAO = 'Não foi possível acessar a agenda. Verifique sua conexão e tente novamente.'
const SEM_VINCULO = 'Seu perfil profissional ainda não está vinculado a um estabelecimento.'

export async function consultarMinhaAgenda(data: string): Promise<AgendaDoDia> {
  const { data: agenda } = await api.get<AgendaDoDia>('/minha-agenda', { params: { data } })
  return agenda
}

export function mensagemDeErroDaAgenda(erro: unknown): string {
  if (!isAxiosError(erro)) return ERRO_PADRAO
  if (!erro.response) return ERRO_CONEXAO

  const { status, data } = erro.response
  const mensagem = typeof data?.message === 'string' ? data.message : ''

  if (status === 404) return SEM_VINCULO
  if (status === 403) return mensagem || 'Você não tem permissão para acessar a agenda.'
  if (status === 400) return mensagem || 'A data informada é inválida.'
  return ERRO_PADRAO
}
