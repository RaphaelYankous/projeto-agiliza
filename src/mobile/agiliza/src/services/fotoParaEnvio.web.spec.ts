import { fotoParaEnvio } from './fotoParaEnvio.web'

describe('fotoParaEnvio no navegador', () => {
  const fetchOriginal = globalThis.fetch

  afterEach(() => {
    globalThis.fetch = fetchOriginal
  })

  it('transforma a URI da foto num arquivo JPEG', async () => {
    const conteudo = new Blob(['imagem'], { type: 'image/jpeg' })
    globalThis.fetch = jest.fn().mockResolvedValue({ blob: () => Promise.resolve(conteudo) })

    const arquivo = await fotoParaEnvio({ uri: 'blob:http://localhost:8081/foto' })

    expect(globalThis.fetch).toHaveBeenCalledWith('blob:http://localhost:8081/foto')
    expect(arquivo).toBeInstanceOf(File)
    expect(arquivo.name).toBe('foto.jpg')
    expect(arquivo.type).toBe('image/jpeg')
    await expect(arquivo.text()).resolves.toBe('imagem')
  })

  it('usa o nome informado no arquivo criado', async () => {
    const conteudo = new Blob(['imagem'], { type: 'image/jpeg' })
    globalThis.fetch = jest.fn().mockResolvedValue({ blob: () => Promise.resolve(conteudo) })

    const arquivo = await fotoParaEnvio({ uri: 'blob:http://localhost:8081/foto' }, 'foto-3.jpg')

    expect(arquivo.name).toBe('foto-3.jpg')
  })
})
