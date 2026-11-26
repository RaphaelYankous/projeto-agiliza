import { isAxiosError } from 'axios'
import { api } from './api'
import type { FotoEscolhida } from './fotoAparelho'
import { fotoParaEnvio } from './fotoParaEnvio'

export const LIMITE_GALERIA = 10

export type FotoGaleria = {
  id: string
  criadaEm: string
}

export class GaleriaError extends Error {}

export function urlFotoGaleria(estabelecimentoId: string, fotoId: string): string {
  return `${api.defaults.baseURL}/estabelecimentos/${estabelecimentoId}/fotos/${fotoId}`
}

export function mensagemLimiteGaleria(existentes: number): string {
  const restantes = LIMITE_GALERIA - existentes
  return restantes > 0
    ? `A galeria aceita no máximo ${LIMITE_GALERIA} fotos. Você pode adicionar mais ${restantes}.`
    : `A galeria já tem ${LIMITE_GALERIA} fotos. Remova uma para adicionar outra.`
}

export async function listarFotosGaleria(estabelecimentoId: string): Promise<FotoGaleria[]> {
  const { data } = await api.get<FotoGaleria[]>(`/estabelecimentos/${estabelecimentoId}/fotos`)
  return data
}

export async function enviarFotosGaleria(estabelecimentoId: string, fotos: FotoEscolhida[]): Promise<FotoGaleria[]> {
  const formulario = new FormData()
  for (let indice = 0; indice < fotos.length; indice++) {
    formulario.append('fotos', await fotoParaEnvio(fotos[indice], `foto-${indice + 1}.jpg`))
  }
  try {
    const { data } = await api.post<FotoGaleria[]>(`/estabelecimentos/${estabelecimentoId}/fotos`, formulario, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  } catch (erro) {
    throw new GaleriaError(mensagemDeErro(erro, 'enviar as fotos'))
  }
}

export async function removerFotoGaleria(estabelecimentoId: string, fotoId: string): Promise<void> {
  try {
    await api.delete(`/estabelecimentos/${estabelecimentoId}/fotos/${encodeURIComponent(fotoId)}`)
  } catch (erro) {
    throw new GaleriaError(mensagemDeErro(erro, 'remover a foto'))
  }
}

function mensagemDeErro(erro: unknown, acao: string): string {
  if (!isAxiosError(erro) || !erro.response) {
    return `Não foi possível ${acao}. Verifique sua conexão e tente novamente.`
  }
  const { status, data } = erro.response
  if (status === 413) return 'A foto deve ter no máximo 2 MB.'
  if (status === 400 && typeof data?.message === 'string') return data.message
  if (status === 403) return 'Você só pode alterar as fotos do seu estabelecimento.'
  if (status === 404) return 'A foto não foi encontrada. Atualize a tela.'
  return `Não foi possível ${acao} agora. Tente novamente em instantes.`
}
