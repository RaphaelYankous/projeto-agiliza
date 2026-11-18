import { api } from './api'

export type Premio = {
  id: string
  desconto: number
  pontosNecessarios: number
  servico: { id: string; nome: string }
}

export async function listarPremios(): Promise<Premio[]> {
  const { data } = await api.get<Premio[]>('/estabelecimentos/meu/premios')
  return data
}
