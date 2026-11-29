import { api } from './api'

export type PerfilGestor = {
  nome: string
  sobrenome: string
  email: string
}

export async function consultarPerfilGestor(): Promise<PerfilGestor> {
  const { data } = await api.get<PerfilGestor>('/gestores/perfil')
  return data
}

export async function consultarFotoPerfil(): Promise<string | null> {
  const { data } = await api.get<{ foto: string | null }>('/usuarios/me/foto')
  return data.foto
}
