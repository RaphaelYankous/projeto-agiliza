import { api } from './api'

export type EstabelecimentoDoGestor = {
  id: string
  nome: string
}

export async function carregarEstabelecimentoDoGestor(): Promise<EstabelecimentoDoGestor | null> {
  const { data } = await api.get<EstabelecimentoDoGestor[]>('/estabelecimentos/meus')
  const [estabelecimento] = data

  return estabelecimento ? { id: estabelecimento.id, nome: estabelecimento.nome } : null
}
