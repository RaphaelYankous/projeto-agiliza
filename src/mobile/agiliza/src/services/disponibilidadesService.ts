import { isAxiosError } from 'axios'
import type { HorarioSemanal } from '@/utils/horarios'
import { api } from './api'

export type Disponibilidade = HorarioSemanal & { id: string }

export async function listarDisponibilidades(profissionalId: string): Promise<Disponibilidade[]> {
  const { data } = await api.get<Disponibilidade[]>(`/profissionais/${profissionalId}/disponibilidades`)
  return data
}

export async function criarDisponibilidade(profissionalId: string, horario: HorarioSemanal): Promise<Disponibilidade> {
  const { data } = await api.post<Disponibilidade>(`/profissionais/${profissionalId}/disponibilidades`, horario)
  return data
}

export async function removerDisponibilidade(id: string): Promise<void> {
  await api.delete(`/disponibilidades/${encodeURIComponent(id)}`)
}

export async function listarMinhasDisponibilidades(): Promise<Disponibilidade[]> {
  const { data } = await api.get<Disponibilidade[]>('/minha-agenda/disponibilidades')
  return data
}

export async function criarMinhaDisponibilidade(horario: HorarioSemanal): Promise<Disponibilidade> {
  const { data } = await api.post<Disponibilidade>('/minha-agenda/disponibilidades', horario)
  return data
}

export async function removerMinhaDisponibilidade(id: string): Promise<void> {
  await api.delete(`/minha-agenda/disponibilidades/${encodeURIComponent(id)}`)
}

export function mensagemDeErroDeHorario(erro: unknown, padrao: string): string {
  if (!isAxiosError(erro) || !erro.response) return padrao
  const { status, data } = erro.response
  if (status >= 400 && status < 500 && typeof data?.message === 'string') return data.message
  return padrao
}
