import type { FotoEscolhida } from './fotoAparelho'

export async function fotoParaEnvio(foto: FotoEscolhida, nome = 'foto.jpg'): Promise<File> {
  const resposta = await fetch(foto.uri)
  const conteudo = await resposta.blob()
  return new File([conteudo], nome, { type: 'image/jpeg' })
}
