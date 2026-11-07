import { isAxiosError } from 'axios'
import { api } from './api'

export type DadosNovoServico = {
  nome: string
  preco: number
  descricao: string
  duracao: number
  pontoFidelidade: number
}

export type ServicoCadastrado = {
  id: string
  nome: string
  preco: number
  descricao: string
  duracao: number
  pontoFidelidade: number
  estabelecimentoId: string
}

export class ServicoError extends Error {}

export async function cadastrarServico(
  estabelecimentoId: string,
  dados: DadosNovoServico,
): Promise<ServicoCadastrado> {
  try {
    const { data } = await api.post<ServicoCadastrado>(
      `/estabelecimentos/${estabelecimentoId}/servicos`,
      {
        nome: dados.nome.trim(),
        preco: dados.preco,
        descricao: dados.descricao.trim(),
        duracao: dados.duracao,
        pontoFidelidade: dados.pontoFidelidade,
      },
    )
    return data
  } catch (erro) {
    throw erroDeServico(erro)
  }
}

function erroDeServico(erro: unknown): ServicoError {
  if (!isAxiosError(erro) || !erro.response) {
    return new ServicoError(
      'Não foi possível cadastrar o serviço. Verifique sua conexão e tente novamente.',
    )
  }

  const { status, data } = erro.response
  const mensagemDeServidor = data?.message
  const mensagem = Array.isArray(mensagemDeServidor)
    ? mensagemDeServidor.join(' ')
    : typeof mensagemDeServidor === 'string'
      ? mensagemDeServidor
      : ''

  if (status === 403) {
    return new ServicoError(
      'Você não tem permissão para cadastrar serviços neste estabelecimento.',
    )
  }
  if (status === 404) {
    return new ServicoError('Estabelecimento não encontrado. Atualize a página e tente novamente.')
  }
  if (status === 400) {
    return new ServicoError(
      mensagem || 'Alguns dados foram recusados pelo servidor. Revise os campos e tente novamente.',
    )
  }
  return new ServicoError('Não foi possível cadastrar o serviço agora. Tente novamente em instantes.')
}
