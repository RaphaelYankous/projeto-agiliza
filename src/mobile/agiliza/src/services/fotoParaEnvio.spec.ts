import { fotoParaEnvio } from './fotoParaEnvio'

describe('fotoParaEnvio no aparelho', () => {
  it('devolve a URI da foto com o nome e o tipo do JPEG', async () => {
    await expect(fotoParaEnvio({ uri: 'file:///ajustada.jpg' })).resolves.toEqual({
      uri: 'file:///ajustada.jpg',
      name: 'foto.jpg',
      type: 'image/jpeg',
    })
  })
})
