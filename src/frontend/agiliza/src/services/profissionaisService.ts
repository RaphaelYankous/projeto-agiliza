import { isAxiosError } from 'axios'
import { api } from './api'
import { somenteDigitos } from '../utils/mascaras'

export type EstabelecimentoDoGestor = {
  id: string
  nome: string
}

export type ServicoDoEstabelecimento = {
  id: string
  nome: string
}

export type ProfissionalDaLista = {
  id: string
  nome: string
  sobrenome: string
  email: string
  foto: string | null
  servicos: ServicoDoEstabelecimento[]
}

export type DadosNovoProfissional = {
  nome: string
  sobrenome: string
  email: string
  cpf: string
  telefone: string
  senha: string
  servicoIds: string[]
}

export class CadastroProfissionalError extends Error {
  readonly campo?: 'email' | 'cpf'

  constructor(message: string, campo?: 'email' | 'cpf') {
    super(message)
    this.campo = campo
  }
}

export async function carregarEstabelecimentoDoGestor(): Promise<EstabelecimentoDoGestor | null> {
  const { data } = await api.get<EstabelecimentoDoGestor[]>('/estabelecimentos/meus')
  const [estabelecimento] = data

  return estabelecimento ? { id: estabelecimento.id, nome: estabelecimento.nome } : null
}

export async function listarServicos(estabelecimentoId: string): Promise<ServicoDoEstabelecimento[]> {
  const { data } = await api.get<ServicoDoEstabelecimento[]>(
    `/estabelecimentos/${estabelecimentoId}/servicos`,
  )

  return data.map((servico) => ({ id: servico.id, nome: servico.nome }))
}

export async function listarProfissionais(estabelecimentoId: string): Promise<ProfissionalDaLista[]> {
  const { data } = await api.get<ProfissionalDaLista[]>(
    `/estabelecimentos/${estabelecimentoId}/profissionais`,
  )

  return data
}

export async function cadastrarProfissional(
  estabelecimentoId: string,
  dados: DadosNovoProfissional,
): Promise<void> {
  try {
    await api.post(`/estabelecimentos/${estabelecimentoId}/profissionais`, {
      nome: dados.nome.trim(),
      sobrenome: dados.sobrenome.trim(),
      email: dados.email.trim(),
      cpf: somenteDigitos(dados.cpf),
      telefone: somenteDigitos(dados.telefone),
      senha: dados.senha,
      servicoIds: dados.servicoIds,
    })
  } catch (erro) {
    throw erroDeCadastro(erro)
  }
}

function erroDeCadastro(erro: unknown): CadastroProfissionalError {
  if (!isAxiosError(erro) || !erro.response) {
    return new CadastroProfissionalError(
      'Não foi possível cadastrar o profissional. Verifique sua conexão e tente novamente.',
    )
  }

  const { status, data } = erro.response
  const mensagem = typeof data?.message === 'string' ? data.message : ''

  if (status === 409 && mensagem.startsWith('Email ')) {
    return new CadastroProfissionalError('Este e-mail já está cadastrado.', 'email')
  }
  if (status === 409 && mensagem.startsWith('CPF ')) {
    return new CadastroProfissionalError('Este CPF já está cadastrado.', 'cpf')
  }
  if (status === 409) return new CadastroProfissionalError('E-mail ou CPF já cadastrado.')
  if (status === 403) {
    return new CadastroProfissionalError('Você não tem permissão para cadastrar profissionais neste estabelecimento.')
  }
  if (status === 400) {
    return new CadastroProfissionalError('Alguns dados foram recusados pelo servidor. Revise os campos e tente novamente.')
  }
  return new CadastroProfissionalError('Não foi possível cadastrar o profissional agora. Tente novamente em instantes.')
}
