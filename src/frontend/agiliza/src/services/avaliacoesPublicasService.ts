import { api } from './api'

export type AvaliacaoPublica = {
  id: string
  nota: number
  comentario: string | null
  cliente: string
  servico: string | null
  profissional: string | null
  createdAt: string
  resposta: string | null
  respondidaEm: string | null
  temFoto: boolean
}

export type PaginaAvaliacoes = {
  media: number | null
  total: number
  distribuicao: Record<'1' | '2' | '3' | '4' | '5', number>
  pagina: number
  limite: number
  itens: AvaliacaoPublica[]
}

export async function listarAvaliacoesDoEstabelecimento(estabelecimentoId: string, pagina = 1, limite = 5): Promise<PaginaAvaliacoes> {
  const { data } = await api.get<PaginaAvaliacoes>(`/estabelecimentos/${encodeURIComponent(estabelecimentoId)}/avaliacoes`, {
    params: { pagina, limite },
  })
  return data
}

export async function responderAvaliacao(avaliacaoId: string, resposta: string): Promise<AvaliacaoPublica> {
  const { data } = await api.put<AvaliacaoPublica>(`/avaliacoes/${encodeURIComponent(avaliacaoId)}/resposta`, { resposta })
  return data
}
