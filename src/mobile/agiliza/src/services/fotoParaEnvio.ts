import type { FotoEscolhida } from './fotoAparelho'

export async function fotoParaEnvio(foto: FotoEscolhida): Promise<Blob> {
  const arquivo = { uri: foto.uri, name: 'foto.jpg', type: 'image/jpeg' }
  return arquivo as unknown as Blob
}
