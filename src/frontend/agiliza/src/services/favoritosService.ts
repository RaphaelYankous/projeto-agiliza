import { api } from './api'
import type { EstabelecimentoBusca } from './estabelecimentoService'

export type AgendamentoRecente = {
  estabelecimento: { id: string; nome: string; fotoAtualizadaEm: string | null }
  servico: { id: string; nome: string; preco: number; duracao: number }
  profissional: { id: string; nome: string }
  ultimaVez: string
}

export async function listarFavoritos(): Promise<EstabelecimentoBusca[]> {
  const { data } = await api.get<EstabelecimentoBusca[]>('/favoritos')
  return data
}

export async function favoritar(estabelecimentoId: string): Promise<void> {
  await api.put(`/favoritos/${encodeURIComponent(estabelecimentoId)}`)
}

export async function desfavoritar(estabelecimentoId: string): Promise<void> {
  await api.delete(`/favoritos/${encodeURIComponent(estabelecimentoId)}`)
}

export async function listarRecentes(): Promise<AgendamentoRecente[]> {
  const { data } = await api.get<AgendamentoRecente[]>('/agendamentos/meus/recentes')
  return data
}
