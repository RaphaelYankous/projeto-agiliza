import { fotoParaEnvio } from './fotoParaEnvio'

describe('fotoParaEnvio no aparelho', () => {
  it('devolve a URI da foto com o nome e o tipo do JPEG', async () => {
    await expect(fotoParaEnvio({ uri: 'file:///ajustada.jpg' })).resolves.toEqual({
      uri: 'file:///ajustada.jpg',
      name: 'foto.jpg',
      type: 'image/jpeg',
    })
  })

  it('usa o nome informado quando passado', async () => {
    await expect(fotoParaEnvio({ uri: 'file:///ajustada.jpg' }, 'foto-2.jpg')).resolves.toEqual({
      uri: 'file:///ajustada.jpg',
      name: 'foto-2.jpg',
      type: 'image/jpeg',
    })
  })
})
