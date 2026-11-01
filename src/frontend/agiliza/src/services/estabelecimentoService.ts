import { api } from './api'

export type Estabelecimento = {
  id: string
  nome: string
  endereco: string
  latitude: number
  longitude: number
}

type ServicoResumo = {
  nome: string
}

export async function listarEstabelecimentos(): Promise<Estabelecimento[]> {
  const { data } = await api.get<Estabelecimento[]>('/estabelecimentos')

  return data
    .map((e) => ({
      id: e.id,
      nome: e.nome,
      endereco: e.endereco,
      latitude: Number(e.latitude),
      longitude: Number(e.longitude),
    }))
    .filter((e) => Number.isFinite(e.latitude) && Number.isFinite(e.longitude))
}

export async function listarNomesDosServicos(estabelecimentoId: string): Promise<string[]> {
  const { data } = await api.get<ServicoResumo[]>(`/estabelecimentos/${estabelecimentoId}/servicos`)

  return data.map((s) => s.nome)
}