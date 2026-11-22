import { isAxiosError } from 'axios'
import { api } from './api'

export type Bloqueio = {
  id: string
  data: string
  horaInicio: string | null
  horaFim: string | null
  motivo: string | null
}

export type NovoBloqueio = {
  data: string
  horaInicio?: string
  horaFim?: string
  motivo?: string
}

const SEM_VINCULO =
  'Sua conta ainda não está vinculada a um profissional. Peça ao gestor para cadastrar seu vínculo no estabelecimento.'
const SEM_PERMISSAO = 'Sua conta não tem permissão para acessar os bloqueios.'
const SEM_CONEXAO = 'Não foi possível conectar ao servidor. Tente novamente em instantes.'

export async function listarBloqueios(): Promise<Bloqueio[]> {
  const { data } = await api.get<Bloqueio[]>('/minha-agenda/bloqueios')
  return data
}

export async function criarBloqueio(bloqueio: NovoBloqueio): Promise<Bloqueio> {
  const { data } = await api.post<Bloqueio>('/minha-agenda/bloqueios', bloqueio)
  return data
}

export async function removerBloqueio(id: string): Promise<void> {
  await api.delete(`/minha-agenda/bloqueios/${encodeURIComponent(id)}`)
}

export function mensagemDeErroDeBloqueio(erro: unknown, padrao: string): string {
  if (!isAxiosError(erro)) return padrao
  if (!erro.response) return SEM_CONEXAO
  const { status, data } = erro.response
  if (status >= 400 && status < 500 && typeof data?.message === 'string') return data.message
  if (status === 404) return SEM_VINCULO
  if (status === 403) return SEM_PERMISSAO
  return padrao
}
