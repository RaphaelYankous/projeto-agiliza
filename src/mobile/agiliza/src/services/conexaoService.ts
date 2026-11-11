import { isAxiosError } from 'axios'
import { api } from './api'

export type ResultadoConexao = 'conectado' | 'endereco-incorreto' | 'sem-conexao'

export const enderecoApi = api.defaults.baseURL ?? ''

export async function verificarConexao(): Promise<ResultadoConexao> {
  try {
    await api.get('/estabelecimentos/busca')
    return 'conectado'
  } catch (erro) {
    if (!isAxiosError(erro) || !erro.response) return 'sem-conexao'
    return erro.response.status === 404 ? 'endereco-incorreto' : 'conectado'
  }
}
