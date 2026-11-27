import { api } from './api'

export type PontosNoEstabelecimento = {
  id: string
  nome: string
  foto: string | null
  fidelidade: boolean
  pontos: number
}

export async function listarMeusPontos(): Promise<PontosNoEstabelecimento[]> {
  const { data } = await api.get<PontosNoEstabelecimento[]>('/fidelidade/meus-pontos')
  return data
}
