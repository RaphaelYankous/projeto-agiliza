import { isAxiosError } from 'axios'
import { api } from './api'

export type FiltrosBusca = {
  nome?: string
  ordenarPor?: 'distancia' | 'preco' | 'nome' | 'avaliacao'
  lat?: number
  lng?: number
  raio?: number
}

export type EstabelecimentoBusca = {
  id: string
  nome: string
  endereco: string
  descricao?: string
  latitude: number
  longitude: number
  distanciaKm: number | null
  avaliacaoMedia: number | null
  totalAvaliacoes: number
  precoMinimo?: number | null
  fotoAtualizadaEm?: string | null
  fidelidade?: boolean
}

export class BuscaEstabelecimentoError extends Error {}

export function urlFotoEstabelecimento(id: string, fotoAtualizadaEm?: string | null): string | null {
  if (!fotoAtualizadaEm) return null
  return `${api.defaults.baseURL}/estabelecimentos/${id}/foto?v=${new Date(fotoAtualizadaEm).getTime()}`
}

export async function buscarEstabelecimentos(filtros: FiltrosBusca = {}): Promise<EstabelecimentoBusca[]> {
  try {
    const resposta = await api.get<EstabelecimentoBusca[]>('/estabelecimentos/busca', {
      params: {
        nome: filtros.nome?.trim() || undefined,
        ordenarPor: filtros.ordenarPor ?? 'avaliacao',
        lat: filtros.lat,
        lng: filtros.lng,
        raio: filtros.raio,
      },
    })
    return resposta.data
  } catch (erro) {
    if (isAxiosError(erro) && !erro.response) {
      throw new BuscaEstabelecimentoError('Não foi possível conectar ao servidor. Verifique sua conexão.')
    }
    throw new BuscaEstabelecimentoError('Não foi possível buscar os estabelecimentos agora.')
  }
}

export type MeuEstabelecimento = {
  id: string
  fidelidade: boolean
  nome?: string
  endereco?: string
  telefone?: string
  horarioAbertura?: string | null
  horarioFechamento?: string | null
}

export type EstabelecimentoDetalhe = {
  id: string
  nome: string
  endereco: string
  descricao?: string | null
  telefone?: string
  horarioAbertura?: string | null
  horarioFechamento?: string | null
  fidelidade?: boolean
  fotoAtualizadaEm?: string | null
}

export type Servico = {
  id: string
  nome: string
  preco: number
}

export type ServicoPublico = Servico & {
  duracao: number
}

export async function buscarMeuEstabelecimento(): Promise<MeuEstabelecimento | null> {
  try {
    const { data } = await api.get<MeuEstabelecimento>('/estabelecimentos/meu')
    return {
      id: data.id,
      fidelidade: data.fidelidade,
      nome: data.nome,
      endereco: data.endereco,
      telefone: data.telefone,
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

export async function buscarEstabelecimento(estabelecimentoId: string): Promise<EstabelecimentoDetalhe> {
  const { data } = await api.get<EstabelecimentoDetalhe>(`/estabelecimentos/${estabelecimentoId}`)
  return data
}

export async function listarServicosPublicos(estabelecimentoId: string): Promise<ServicoPublico[]> {
  const { data } = await api.get<ServicoPublico[]>(`/estabelecimentos/${estabelecimentoId}/servicos/publicos`)
  return data.map(({ id, nome, preco, duracao }) => ({ id, nome, preco, duracao }))
}
