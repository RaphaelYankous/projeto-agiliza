import { api } from './api'

export type PerfilCliente = {
  id: string
  nome: string
  sobrenome: string
  email: string
}

export async function consultarPerfil(): Promise<PerfilCliente> {
  const { data } = await api.get<PerfilCliente>('/meu-perfil-cliente')
  return data
}