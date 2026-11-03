import { isAxiosError } from 'axios'
import { api } from './api'
import { somenteDigitos } from '../utils/mascaras'

export type PerfilCadastro = 'cliente' | 'gestor'

export type DadosCadastro = {
  nome: string
  sobrenome: string
  email: string
  cpf: string
  telefone: string
  senha: string
}

const ENDPOINT_POR_PERFIL: Record<PerfilCadastro, string> = {
  cliente: '/clientes',
  gestor: '/gestores',
}

export class CadastroError extends Error {}

export async function cadastrarUsuario(perfil: PerfilCadastro, dados: DadosCadastro): Promise<void> {
  try {
    await api.post(ENDPOINT_POR_PERFIL[perfil], {
      nome: dados.nome.trim(),
      sobrenome: dados.sobrenome.trim(),
      email: dados.email.trim(),
      cpf: somenteDigitos(dados.cpf),
      telefone: somenteDigitos(dados.telefone),
      senha: dados.senha,
    })
  } catch (erro) {
    throw new CadastroError(mensagemDeErro(erro))
  }
}

function mensagemDeErro(erro: unknown): string {
  if (!isAxiosError(erro) || !erro.response) {
    return 'Não foi possível concluir o cadastro. Verifique sua conexão e tente novamente.'
  }

  const { status, data } = erro.response
  const mensagens: string[] = Array.isArray(data?.message)
    ? data.message
    : typeof data?.message === 'string'
      ? [data.message]
      : []

  if (status === 409 && mensagens.length > 0) return mensagens.join(' ')
  const duplicado = mensagens.find((mensagem) => mensagem.includes('já está em uso'))
  if (duplicado) {
    return duplicado.startsWith('email') ? 'Este e-mail já está cadastrado.' : 'Este CPF já está cadastrado.'
  }

  if (status === 400) return 'Alguns dados foram recusados pelo servidor. Revise os campos e tente novamente.'
  return 'Não foi possível concluir o cadastro agora. Tente novamente em instantes.'
}
