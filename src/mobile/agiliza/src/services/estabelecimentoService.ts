import { isAxiosError } from 'axios'
import { api } from './api'

export type MeuEstabelecimento = {
  id: string
  fidelidade: boolean
  horarioAbertura?: string | null
  horarioFechamento?: string | null
}

export type Servico = {
  id: string
  nome: string
  preco: number
}

export async function buscarMeuEstabelecimento(): Promise<MeuEstabelecimento | null> {
  try {
    const { data } = await api.get<MeuEstabelecimento>('/estabelecimentos/meu')
    return {
      id: data.id,
      fidelidade: data.fidelidade,
      horarioAbertura: data.horarioAbertura ?? null,
      horarioFechamento: data.horarioFechamento ?? null,
    }
  } catch (erro) {
    if (isAxiosError(erro) && erro.response?.status === 404) return null
    throw erro
  }
}

export async function listarServicos(estabelecimentoId: string): Promise<Servico[]> {
  const { data } = await api.get<Servico[]>(`/estabelecimentos/${estabelecimentoId}/servicos`)
  return data.map(({ id, nome, preco }) => ({ id, nome, preco }))
}
