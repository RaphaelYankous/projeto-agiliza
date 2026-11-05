import { api } from './api'

export type Disponibilidade = { horaInicio: string; horaFim: string }
export type Bloqueio = { id: string; data: string; horaInicio: string | null; horaFim: string | null; motivo: string | null }
export type Agendamento = {
  id: string
  horaInicio: string
  horaFim: string
  cliente: string
  servico: string
  status: number
}
export type AgendaDoDia = {
  data: string
  disponibilidades: Disponibilidade[]
  bloqueios: Bloqueio[]
  agendamentos: Agendamento[]
}

export async function consultarMinhaAgenda(data: string): Promise<AgendaDoDia> {
  const resposta = await api.get<AgendaDoDia>('/minha-agenda', { params: { data } })
  return resposta.data
}

export async function listarBloqueios(): Promise<Bloqueio[]> {
  const resposta = await api.get<Bloqueio[]>('/minha-agenda/bloqueios')
  return resposta.data
}

export async function criarBloqueio(data: string, horaInicio?: string, horaFim?: string, motivo?: string): Promise<Bloqueio> {
  const resposta = await api.post<Bloqueio>('/minha-agenda/bloqueios', { data, horaInicio, horaFim, motivo })
  return resposta.data
}

export async function removerBloqueio(id: string) {
  await api.delete(`/minha-agenda/bloqueios/${encodeURIComponent(id)}`)
}
