import { api } from './api'
import type { StatusAgendamento } from './agendamentosService'

export type DisponibilidadeDaEquipe = { horaInicio: string; horaFim: string }
export type BloqueioDaEquipe = {
  id: string
  data: string
  horaInicio: string | null
  horaFim: string | null
  motivo: string | null
}
export type AgendamentoDaEquipe = {
  id: string
  horaInicio: string
  horaFim: string
  cliente: string
  servico: string
  status: StatusAgendamento
}
export type AgendaDoProfissional = {
  data: string
  fidelidade?: boolean
  disponibilidades: DisponibilidadeDaEquipe[]
  bloqueios: BloqueioDaEquipe[]
  agendamentos: AgendamentoDaEquipe[]
}

export async function consultarAgendaDoProfissional(profissionalId: string, data: string) {
  const { data: agenda } = await api.get<AgendaDoProfissional>(
    `/agenda-gestor/${encodeURIComponent(profissionalId)}`,
    { params: { data } },
  )
  return agenda
}
