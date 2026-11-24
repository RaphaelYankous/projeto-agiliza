import { isAxiosError } from 'axios'
import { api } from './api'
import type { FotoEscolhida } from './fotoAparelho'
import { fotoParaEnvio } from './fotoParaEnvio'

export const COMENTARIO_MAXIMO = 500

export type AvaliacaoDoCliente = {
  agendamentoId: string
  nota: number
  comentario: string
  temFoto: boolean
}

export type DadosAvaliacao = {
  nota: number
  comentario: string
  foto?: FotoEscolhida
}

type AcaoAvaliacao = 'carregar' | 'enviar'

const MENSAGENS_FOTO = ['A foto deve ser um arquivo JPG, PNG ou WebP válido.', 'A foto deve ter no máximo 2 MB.']
const ALFABETO_BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

export class AvaliacaoError extends Error {
  // 409 = atendimento já avaliado ou ainda não concluído
  readonly conflito: boolean
  readonly campo?: 'foto'

  constructor(mensagem: string, conflito = false, campo?: 'foto') {
    super(mensagem)
    this.conflito = conflito
    this.campo = campo
  }
}

export async function listarMinhasAvaliacoes(): Promise<AvaliacaoDoCliente[]> {
  try {
    const { data } = await api.get<AvaliacaoDoCliente[]>('/avaliacoes/cliente/minhas')
    return data
  } catch (erro) {
    throw erroDeAvaliacao(erro, 'carregar')
  }
}

// A foto é privada (exige o token), então é baixada pela API autenticada e convertida para data URI.
export async function buscarFotoAvaliacao(agendamentoId: string): Promise<string> {
  const resposta = await api.get<ArrayBuffer>(
    `/avaliacoes/agendamento/${encodeURIComponent(agendamentoId)}/foto`,
    { responseType: 'arraybuffer' },
  )
  const cabecalhoTipo = resposta.headers?.['content-type']
  const tipo = typeof cabecalhoTipo === 'string' && cabecalhoTipo ? cabecalhoTipo.split(';')[0].trim() : 'image/jpeg'
  const base64 = bytesParaBase64(new Uint8Array(resposta.data))
  return `data:${tipo};base64,${base64}`
}

export async function enviarAvaliacao(agendamentoId: string, dados: DadosAvaliacao): Promise<void> {
  try {
    const formulario = new FormData()
    formulario.append('nota', String(dados.nota))
    const comentario = dados.comentario.trim()
    if (comentario) formulario.append('comentario', comentario)
    if (dados.foto) formulario.append('foto', await fotoParaEnvio(dados.foto))

    await api.post(`/avaliacoes/agendamento/${encodeURIComponent(agendamentoId)}`, formulario, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  } catch (erro) {
    throw erroDeAvaliacao(erro, 'enviar')
  }
}

function bytesParaBase64(bytes: Uint8Array): string {
  let resultado = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i]
    const b2 = i + 1 < bytes.length ? bytes[i + 1] : 0
    const b3 = i + 2 < bytes.length ? bytes[i + 2] : 0
    const trio = (b1 << 16) | (b2 << 8) | b3

    resultado += ALFABETO_BASE64[(trio >> 18) & 63]
    resultado += ALFABETO_BASE64[(trio >> 12) & 63]
    resultado += i + 1 < bytes.length ? ALFABETO_BASE64[(trio >> 6) & 63] : '='
    resultado += i + 2 < bytes.length ? ALFABETO_BASE64[trio & 63] : '='
  }
  return resultado
}

function erroDeAvaliacao(erro: unknown, acao: AcaoAvaliacao): AvaliacaoError {
  if (!isAxiosError(erro) || !erro.response) {
    return new AvaliacaoError(
      `Não foi possível ${acao} a avaliação. Verifique sua conexão e tente novamente.`,
    )
  }

  const { status, data } = erro.response
  const mensagem = typeof data?.message === 'string' ? data.message : ''

  if (status === 409) return new AvaliacaoError(mensagem || 'Este atendimento já foi avaliado.', true)
  if (status === 413) return new AvaliacaoError('A foto deve ter no máximo 2 MB.', false, 'foto')
  if (status === 400) {
    if (MENSAGENS_FOTO.includes(mensagem)) return new AvaliacaoError(mensagem, false, 'foto')
    return new AvaliacaoError(mensagem || 'Confira a nota, o comentário e a foto e tente novamente.')
  }
  if (status === 404) return new AvaliacaoError('Atendimento não encontrado.')
  if (status === 403) return new AvaliacaoError('Você não tem permissão para avaliar este atendimento.')
  return new AvaliacaoError(`Não foi possível ${acao} a avaliação agora. Tente novamente em instantes.`)
}
