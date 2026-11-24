import { isAxiosError } from 'axios'
import { api } from './api'

export type Premio = {
  id: string
  desconto: number
  pontosNecessarios: number
  servico: { id: string; nome: string }
}

export type DadosPremio = {
  servicoId: string
  desconto: number
  pontosNecessarios: number
}

export class PremioRepetidoError extends Error {}

export async function listarPremios(): Promise<Premio[]> {
  const { data } = await api.get<Premio[]>('/estabelecimentos/meu/premios')
  return data
}

export async function criarPremio(dados: DadosPremio): Promise<void> {
  await salvar(() => api.post('/estabelecimentos/meu/premios', dados))
}

export async function atualizarPremio(id: string, dados: DadosPremio): Promise<void> {
  await salvar(() => api.patch(`/estabelecimentos/meu/premios/${id}`, dados))
}

export async function excluirPremio(id: string): Promise<void> {
  await api.delete(`/estabelecimentos/meu/premios/${id}`)
}

async function salvar(enviar: () => Promise<unknown>): Promise<void> {
  try {
    await enviar()
  } catch (erro) {
    if (isAxiosError(erro) && erro.response?.status === 409) {
      throw new PremioRepetidoError(erro.response.data?.message)
    }
    throw erro
  }
}
