import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import {
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
  type ImagePickerOptions,
} from 'expo-image-picker'

export type FotoEscolhida = { uri: string }

export type OrigemFoto = 'camera' | 'galeria'

export type ResultadoFoto =
  | { tipo: 'foto'; foto: FotoEscolhida }
  | { tipo: 'cancelado' }
  | { tipo: 'sem-permissao' }
  | { tipo: 'erro' }

export type ResultadoFotosGaleria =
  | { tipo: 'fotos'; fotos: FotoEscolhida[] }
  | { tipo: 'cancelado' }
  | { tipo: 'sem-permissao' }
  | { tipo: 'erro' }

const LARGURA_MAXIMA = 800
const LARGURA_MAXIMA_GALERIA = 1280

const OPCOES_SELETOR: ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 1,
}

async function ajustarImagem(uri: string, largura: number, larguraMaxima: number): Promise<FotoEscolhida> {
  const contexto = ImageManipulator.manipulate(uri)
  if (largura > larguraMaxima) contexto.resize({ width: larguraMaxima })
  const renderizada = await contexto.renderAsync()
  const salva = await renderizada.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 })
  return { uri: salva.uri }
}

export async function escolherFoto(origem: OrigemFoto): Promise<ResultadoFoto> {
  try {
    if (origem === 'camera') {
      const permissao = await requestCameraPermissionsAsync()
      if (!permissao.granted) return { tipo: 'sem-permissao' }
    }

    const resultado =
      origem === 'camera' ? await launchCameraAsync(OPCOES_SELETOR) : await launchImageLibraryAsync(OPCOES_SELETOR)
    if (resultado.canceled) return { tipo: 'cancelado' }

    const [imagem] = resultado.assets
    const foto = await ajustarImagem(imagem.uri, imagem.width, LARGURA_MAXIMA)
    return { tipo: 'foto', foto }
  } catch {
    return { tipo: 'erro' }
  }
}

export async function escolherFotosGaleria(origem: OrigemFoto, limite: number): Promise<ResultadoFotosGaleria> {
  try {
    if (origem === 'camera') {
      const permissao = await requestCameraPermissionsAsync()
      if (!permissao.granted) return { tipo: 'sem-permissao' }
    }

    const resultado =
      origem === 'camera'
        ? await launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
        : await launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsMultipleSelection: true,
            selectionLimit: limite,
            orderedSelection: true,
            quality: 1,
          })

    if (resultado.canceled || resultado.assets.length === 0) return { tipo: 'cancelado' }

    const fotos: FotoEscolhida[] = []
    for (const imagem of resultado.assets) {
      fotos.push(await ajustarImagem(imagem.uri, imagem.width, LARGURA_MAXIMA_GALERIA))
    }

    return { tipo: 'fotos', fotos }
  } catch {
    return { tipo: 'erro' }
  }
}
