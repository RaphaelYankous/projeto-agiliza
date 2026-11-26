import type { FotoEscolhida } from './fotoAparelho'

export async function fotoParaEnvio(foto: FotoEscolhida, nome = 'foto.jpg'): Promise<Blob> {
  const arquivo = { uri: foto.uri, name: nome, type: 'image/jpeg' }
  return arquivo as unknown as Blob
}
