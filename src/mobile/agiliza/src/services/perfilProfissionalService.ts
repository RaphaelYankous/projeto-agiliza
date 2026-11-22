import { isAxiosError } from 'axios'
import type { Funcionamento } from '@/utils/horarios'
import { api } from './api'
import type { FotoEscolhida } from './fotoAparelho'
import { fotoParaEnvio } from './fotoParaEnvio'

export type MeuPerfilProfissional = {
  nome: string
  sobrenome: string
  funcao: string
  estabelecimento: string
  foto: string | null
  servicos: { id: string; nome: string; preco: number; duracao: number }[]
  horarioAbertura?: string | null
  horarioFechamento?: string | null
}

export type AvaliacoesProfissional = {
  media: number | null
  quantidade: number
  avaliacoes: { id: string; nota: number; comentario: string }[]
}

export async function consultarPerfil(): Promise<MeuPerfilProfissional> {
  const { data } = await api.get<MeuPerfilProfissional>('/meu-perfil-profissional')
  return data
}

export async function buscarMeuFuncionamento(): Promise<Funcionamento | undefined> {
  const { horarioAbertura, horarioFechamento } = await consultarPerfil()
  return horarioAbertura && horarioFechamento ? { horarioAbertura, horarioFechamento } : undefined
}

export async function consultarAvaliacoes(): Promise<AvaliacoesProfissional> {
  const { data } = await api.get<AvaliacoesProfissional>('/meu-perfil-profissional/avaliacoes')
  return data
}

export async function atualizarNome(nome: string, sobrenome: string): Promise<Pick<MeuPerfilProfissional, 'nome' | 'sobrenome'>> {
  const { data } = await api.patch<Pick<MeuPerfilProfissional, 'nome' | 'sobrenome'>>('/meu-perfil-profissional', { nome: nome.trim(), sobrenome: sobrenome.trim() })
  return data
}

export async function atualizarFoto(foto: FotoEscolhida): Promise<Pick<MeuPerfilProfissional, 'foto'>> {
  const formulario = new FormData()
  formulario.append('foto', await fotoParaEnvio(foto))
  const { data } = await api.patch<Pick<MeuPerfilProfissional, 'foto'>>('/meu-perfil-profissional/foto', formulario, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function removerFoto(): Promise<Pick<MeuPerfilProfissional, 'foto'>> {
  const { data } = await api.delete<Pick<MeuPerfilProfissional, 'foto'>>('/meu-perfil-profissional/foto')
  return data
}

export function mensagemDeErroDoPerfil(erro: unknown): string {
  return isAxiosError(erro) && erro.response?.status === 404
    ? 'Sua conta ainda não está vinculada a um profissional e estabelecimento. Peça ao gestor para concluir seu cadastro.'
    : 'Não foi possível carregar seu perfil profissional. Verifique sua conexão e tente novamente.'
}
