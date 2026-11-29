import { isAxiosError } from 'axios'
import { api } from './api'
import type { Premio } from './premiosService'

export type { Premio }

export type PontosNoEstabelecimento = {
  id: string
  nome: string
  foto: string | null
  fidelidade: boolean
  pontos: number
}

export type ComprovanteResgate = {
  estabelecimento: { id: string; nome: string }
  servico: { id: string; nome: string }
  desconto: number
  pontosGastos: number
  dataHora: string
  saldoRestante: number
}

export class ResgateError extends Error {
  readonly recarregar: boolean

  constructor(message: string, recarregar: boolean) {
    super(message)
    this.recarregar = recarregar
  }
}

export async function listarMeusPontos(): Promise<PontosNoEstabelecimento[]> {
  const { data } = await api.get<PontosNoEstabelecimento[]>('/fidelidade/meus-pontos')
  return data
}

export async function listarPremiosDoEstabelecimento(estabelecimentoId: string): Promise<Premio[] | null> {
  try {
    const { data } = await api.get<Premio[]>(
      `/estabelecimentos/${encodeURIComponent(estabelecimentoId)}/premios`,
    )
    return data
  } catch (erro) {
    if (isAxiosError(erro) && erro.response?.status === 404) return null
    throw erro
  }
}

export async function resgatarPremio(premioId: string): Promise<ComprovanteResgate> {
  try {
    const { data } = await api.post<ComprovanteResgate>(
      `/fidelidade/premios/${encodeURIComponent(premioId)}/resgatar`,
    )
    return data
  } catch (erro) {
    throw erroDeResgate(erro)
  }
}

function erroDeResgate(erro: unknown): ResgateError {
  if (!isAxiosError(erro) || !erro.response) {
    return new ResgateError(
      'Não foi possível resgatar o prêmio. Verifique sua conexão e tente novamente.',
      false,
    )
  }
  const { status, data } = erro.response
  if (status === 409) {
    const mensagem = typeof data?.message === 'string' ? data.message : ''
    return new ResgateError(mensagem || 'Não foi possível resgatar este prêmio.', true)
  }
  if (status === 404) {
    return new ResgateError('Prêmio não encontrado.', true)
  }
  return new ResgateError(
    'Não foi possível resgatar o prêmio agora. Tente novamente em instantes.',
    false,
  )
}
