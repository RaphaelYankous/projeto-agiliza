import { isAxiosError } from 'axios'
import { api } from './api'
import type { FotoEscolhida } from './fotoAparelho'
import { fotoParaEnvio } from './fotoParaEnvio'

export type FiltrosBusca = {
  nome?: string
  ordenarPor?: 'distancia' | 'preco' | 'nome' | 'avaliacao'
  lat?: number
  lng?: number
  raio?: number
  categoria?: string
  notaMinima?: number
  abertoAgora?: boolean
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
  categoria?: string | null
  abertoAgora?: boolean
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
        categoria: filtros.categoria || undefined,
        notaMinima: filtros.notaMinima,
        abertoAgora: filtros.abertoAgora ? 'true' : undefined,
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

export type DadosDoEstabelecimento = {
  id: string
  nome: string
  razaoSocial: string
  cnpj: string
  email: string
  endereco: string
  latitude: number
  longitude: number
  telefone: string
  descricao?: string | null
  fidelidade: boolean
  redeSocial?: string[] | null
  horarioAbertura?: string | null
  horarioFechamento?: string | null
  diasFuncionamento?: string[] | null
  fotoAtualizadaEm?: string | null
  gestorId?: string
}

export type DadosParaSalvarEstabelecimento = Omit<DadosDoEstabelecimento, 'id' | 'fotoAtualizadaEm' | 'gestorId'>

export class EstabelecimentoError extends Error {
  readonly campo?: 'cnpj' | 'email'

  constructor(message: string, campo?: 'cnpj' | 'email') {
    super(message)
    this.campo = campo
  }
}

export class FotoEstabelecimentoError extends Error {}

export async function buscarDadosDoEstabelecimento(): Promise<DadosDoEstabelecimento | null> {
  try {
    const { data } = await api.get<DadosDoEstabelecimento>('/estabelecimentos/meu')
    return data
  } catch (erro) {
    if (isAxiosError(erro) && erro.response?.status === 404) return null
    throw erro
  }
}

export async function atualizarEstabelecimento(
  id: string,
  dados: DadosParaSalvarEstabelecimento,
): Promise<void> {
  try {
    await api.patch(`/estabelecimentos/${id}`, dados)
  } catch (erro) {
    throw erroDeEstabelecimento(erro, 'salvar')
  }
}

export async function cadastrarEstabelecimento(
  dados: DadosParaSalvarEstabelecimento,
): Promise<{ id: string }> {
  try {
    const { data } = await api.post<{ id: string }>('/estabelecimentos', dados)
    return data
  } catch (erro) {
    throw erroDeEstabelecimento(erro, 'cadastrar')
  }
}

export async function enviarFotoEstabelecimento(id: string, foto: FotoEscolhida): Promise<void> {
  const formulario = new FormData()
  formulario.append('foto', await fotoParaEnvio(foto))
  try {
    await api.patch(`/estabelecimentos/${id}/foto`, formulario, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  } catch (erro) {
    throw new FotoEstabelecimentoError(mensagemDeErroDaFoto(erro))
  }
}

function mensagemDeServidor(erro: unknown): string {
  if (!isAxiosError(erro)) return ''
  const mensagem = erro.response?.data?.message
  if (Array.isArray(mensagem)) return mensagem.join(' ')
  return typeof mensagem === 'string' ? mensagem : ''
}

export function erroDeEstabelecimento(
  erro: unknown,
  acao: 'carregar' | 'salvar' | 'cadastrar',
): EstabelecimentoError {
  if (!isAxiosError(erro) || !erro.response) {
    return new EstabelecimentoError(
      `Não foi possível ${acao} o estabelecimento. Verifique sua conexão e tente novamente.`,
    )
  }

  const { status } = erro.response
  const mensagem = mensagemDeServidor(erro)

  if (status === 403) {
    return new EstabelecimentoError('Você não tem permissão para alterar este estabelecimento.')
  }
  if (status === 404) {
    return new EstabelecimentoError('Estabelecimento não encontrado. Atualize a tela e tente novamente.')
  }
  if (status === 409) {
    if (/cnpj/i.test(mensagem)) return new EstabelecimentoError(mensagem, 'cnpj')
    if (/e-?mail/i.test(mensagem)) return new EstabelecimentoError(mensagem, 'email')
    return new EstabelecimentoError(mensagem || 'O CNPJ ou e-mail informado já está cadastrado.')
  }
  if (status === 400) {
    return new EstabelecimentoError(mensagem || 'Revise os dados informados e tente novamente.')
  }
  return new EstabelecimentoError(
    `Não foi possível ${acao} o estabelecimento agora. Tente novamente em instantes.`,
  )
}

function mensagemDeErroDaFoto(erro: unknown): string {
  if (!isAxiosError(erro) || !erro.response) {
    return 'Não foi possível enviar a foto. Verifique sua conexão e tente novamente.'
  }
  const { status } = erro.response
  if (status === 413) return 'A foto deve ter no máximo 2 MB.'
  if (status === 400) return mensagemDeServidor(erro) || 'A foto deve ser um arquivo JPG, PNG ou WebP válido.'
  if (status === 403) return 'Você só pode alterar a foto do seu estabelecimento.'
  return 'Não foi possível enviar a foto agora. Tente novamente em instantes.'
}
