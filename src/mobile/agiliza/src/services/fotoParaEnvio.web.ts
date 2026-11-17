import type { FotoEscolhida } from './fotoAparelho'

export async function fotoParaEnvio(foto: FotoEscolhida): Promise<File> {
  const resposta = await fetch(foto.uri)
  const conteudo = await resposta.blob()
  return new File([conteudo], 'foto.jpg', { type: 'image/jpeg' })
}
