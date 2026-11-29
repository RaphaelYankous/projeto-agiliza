import { api } from './api'

export type PerfilGestor = {
  id: string
  usuarioId?: string
  nome: string
  sobrenome: string
  email: string
  cpf: string
  telefone: string
}

export async function consultarPerfilGestor(): Promise<PerfilGestor> {
  const { data } = await api.get<PerfilGestor>('/gestores/perfil')
  return data
}

export async function consultarFotoPerfil(): Promise<string | null> {
  const { data } = await api.get<{ foto: string | null }>('/usuarios/me/foto')
  return data.foto
}

export type DadosAtualizacaoGestor = Pick<PerfilGestor, 'nome' | 'sobrenome' | 'email' | 'cpf' | 'telefone'>

export async function atualizarPerfilGestor(
  id: string,
  dados: DadosAtualizacaoGestor,
): Promise<PerfilGestor> {
  const { data } = await api.patch<{
    usuario?: Omit<PerfilGestor, 'id'>
  } & Partial<PerfilGestor>>(`/gestores/${id}`, {
    ...dados,
    nome: dados.nome.trim(),
    sobrenome: dados.sobrenome.trim(),
    email: dados.email.trim(),
    cpf: dados.cpf.replace(/\D/g, ''),
    telefone: dados.telefone.replace(/\D/g, ''),
  })
  const usuario = data.usuario ?? data
  return {
    id,
    nome: usuario.nome ?? dados.nome,
    sobrenome: usuario.sobrenome ?? dados.sobrenome,
    email: usuario.email ?? dados.email,
    cpf: usuario.cpf ?? dados.cpf,
    telefone: usuario.telefone ?? dados.telefone,
  }
}
