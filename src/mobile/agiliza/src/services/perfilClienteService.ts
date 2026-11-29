import { isAxiosError } from 'axios'
import { somenteDigitos } from '@/utils/mascaras'
import { api } from './api'
import type { FotoEscolhida } from './fotoAparelho'
import { fotoParaEnvio } from './fotoParaEnvio'

export type PerfilCliente = {
  id: string
  nome: string
  sobrenome: string
  email: string
}

export type DadosCliente = PerfilCliente & {
  cpf: string
  telefone: string
}

export type DadosEdicaoCliente = {
  nome: string
  sobrenome: string
  email: string
  telefone: string
  foto?: FotoEscolhida
}

type ClienteDaApi = {
  id: string
  usuario: Omit<DadosCliente, 'id'>
}

type AcaoCliente = 'carregar' | 'salvar'

export class ClienteError extends Error {
  readonly campo?: 'email' | 'foto'

  constructor(message: string, campo?: 'email' | 'foto') {
    super(message)
    this.campo = campo
  }
}

const MENSAGENS_FOTO = ['A foto deve ser um arquivo JPG, PNG ou WebP válido.', 'A foto deve ter no máximo 2 MB.']

export async function consultarPerfil(): Promise<PerfilCliente> {
  const { data } = await api.get<PerfilCliente>('/meu-perfil-cliente')
  return data
}

export async function consultarFoto(): Promise<string | null> {
  const { data } = await api.get<{ foto: string | null }>('/usuarios/me/foto')
  return data.foto
}

export async function buscarMeusDados(): Promise<DadosCliente> {
  try {
    const { id } = await consultarPerfil()
    const { data } = await api.get<ClienteDaApi>(`/clientes/${encodeURIComponent(id)}`)
    const { nome, sobrenome, email, cpf, telefone } = data.usuario
    return { id: data.id, nome, sobrenome, email, cpf, telefone }
  } catch (erro) {
    throw erroDoCliente(erro, 'carregar')
  }
}

export async function atualizarMeusDados(id: string, dados: DadosEdicaoCliente): Promise<void> {
  const formulario = new FormData()
  formulario.append('nome', dados.nome.trim())
  formulario.append('sobrenome', dados.sobrenome.trim())
  formulario.append('email', dados.email.trim())
  formulario.append('telefone', somenteDigitos(dados.telefone))
  if (dados.foto) formulario.append('foto', await fotoParaEnvio(dados.foto))

  try {
    await api.patch(`/clientes/${encodeURIComponent(id)}`, formulario, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  } catch (erro) {
    throw erroDoCliente(erro, 'salvar')
  }
}

function erroDoCliente(erro: unknown, acao: AcaoCliente): ClienteError {
  if (!isAxiosError(erro) || !erro.response) {
    return new ClienteError(`Não foi possível ${acao} seus dados. Verifique sua conexão e tente novamente.`)
  }

  const { status, data } = erro.response
  const mensagens: string[] = Array.isArray(data?.message)
    ? data.message
    : typeof data?.message === 'string'
      ? [data.message]
      : []
  const mensagemFoto = mensagens.find((mensagem) => MENSAGENS_FOTO.includes(mensagem))

  if (mensagemFoto) return new ClienteError(mensagemFoto, 'foto')
  if (status === 409 && mensagens.some((mensagem) => mensagem.startsWith('Email '))) {
    return new ClienteError('Este e-mail já está em uso por outro usuário.', 'email')
  }
  if (status === 403) return new ClienteError('Você só pode acessar e alterar os seus próprios dados.')
  if (status === 404) return new ClienteError('Cadastro de cliente não encontrado.')
  if (status === 400) {
    return new ClienteError(
      mensagens.length > 0
        ? mensagens.join(' ')
        : 'Alguns dados foram recusados pelo servidor. Revise os campos e tente novamente.',
    )
  }
  return new ClienteError(`Não foi possível ${acao} seus dados agora. Tente novamente em instantes.`)
}
