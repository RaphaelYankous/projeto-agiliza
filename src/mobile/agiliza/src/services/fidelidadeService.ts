import { isAxiosError } from 'axios'
import { api } from './api'
import type { Premio } from './premiosService'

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

export async function listarPremiosDoEstabelecimento(estabelecimentoId: string): Promise<Premio[] | null> {
  try {
    const { data } = await api.get<Premio[]>(`/estabelecimentos/${encodeURIComponent(estabelecimentoId)}/premios`)
    return data
  } catch (erro) {
    if (isAxiosError(erro) && erro.response?.status === 404) return null
    throw erro
  }
}
