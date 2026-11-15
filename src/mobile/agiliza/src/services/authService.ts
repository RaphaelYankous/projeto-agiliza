import { isAxiosError } from 'axios'
import { api } from './api'

export class LoginError extends Error {}

export async function entrar(email: string, senha: string): Promise<string> {
  try {
    const resposta = await api.post<{ access_token: string }>('/auth/login', {
      email: email.trim(),
      senha,
    })
    return resposta.data.access_token
  } catch (erro) {
    throw new LoginError(mensagemDeErroLogin(erro))
  }
}

function mensagemDeErroLogin(erro: unknown): string {
  if (!isAxiosError(erro) || !erro.response) {
    return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.'
  }
  if (erro.response.status === 401) return 'E-mail ou senha inválidos.'
  return 'Não foi possível entrar agora. Tente novamente em instantes.'
}
