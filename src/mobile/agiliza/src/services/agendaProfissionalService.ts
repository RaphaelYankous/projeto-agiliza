import { isAxiosError } from 'axios'
import { api } from './api'
import type { StatusAgendamento } from './agendamentosService'

export type DisponibilidadeAgenda = {
  horaInicio: string
  horaFim: string
}

export type BloqueioAgenda = {
  id: string
  data: string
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
  disponibilidades: DisponibilidadeAgenda[]
  bloqueios: BloqueioAgenda[]
  agendamentos: AgendamentoDaAgenda[]
}

export async function consultarMinhaAgenda(data: string): Promise<AgendaDoDia> {
  const { data: agenda } = await api.get<AgendaDoDia>('/minha-agenda', { params: { data } })
  return agenda
}

export function mensagemDeErroDaAgenda(erro: unknown): string {
  if (isAxiosError(erro) && erro.response?.status === 404) {
    return 'Seu perfil profissional ainda não está vinculado a um estabelecimento.'
  }
  return 'Não foi possível carregar sua agenda. Tente novamente.'
}
