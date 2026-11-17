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

const LARGURA_MAXIMA = 800

const OPCOES_SELETOR: ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 1,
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
    const contexto = ImageManipulator.manipulate(imagem.uri)
    if (imagem.width > LARGURA_MAXIMA) contexto.resize({ width: LARGURA_MAXIMA })
    const renderizada = await contexto.renderAsync()
    const salva = await renderizada.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 })

    return { tipo: 'foto', foto: { uri: salva.uri } }
  } catch {
    return { tipo: 'erro' }
  }
}
