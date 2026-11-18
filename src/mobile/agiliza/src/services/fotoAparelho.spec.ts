import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import { launchCameraAsync, launchImageLibraryAsync, requestCameraPermissionsAsync } from 'expo-image-picker'
import { escolherFoto } from './fotoAparelho'

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}))

jest.mock('expo-image-manipulator', () => ({
  ImageManipulator: { manipulate: jest.fn() },
  SaveFormat: { JPEG: 'jpeg', PNG: 'png', WEBP: 'webp' },
}))

const permissaoMock = jest.mocked(requestCameraPermissionsAsync)
const cameraMock = jest.mocked(launchCameraAsync)
const galeriaMock = jest.mocked(launchImageLibraryAsync)
const manipularMock = jest.mocked(ImageManipulator.manipulate)

const resize = jest.fn()
const saveAsync = jest.fn()
const renderAsync = jest.fn()

function escolhida(width: number) {
  return { canceled: false, assets: [{ uri: 'file:///original.heic', width, height: width }] } as never
}

describe('escolherFoto', () => {
  beforeEach(() => {
    jest.resetAllMocks()
    permissaoMock.mockResolvedValue({ granted: true } as never)
    cameraMock.mockResolvedValue(escolhida(3024))
    galeriaMock.mockResolvedValue(escolhida(3024))
    saveAsync.mockResolvedValue({ uri: 'file:///ajustada.jpg', width: 800, height: 800 })
    renderAsync.mockResolvedValue({ saveAsync })
    const contexto = { resize, renderAsync }
    resize.mockReturnValue(contexto)
    manipularMock.mockReturnValue(contexto as never)
  })

  it('abre a câmera com a permissão e devolve a foto ajustada', async () => {
    await expect(escolherFoto('camera')).resolves.toEqual({ tipo: 'foto', foto: { uri: 'file:///ajustada.jpg' } })

    expect(permissaoMock).toHaveBeenCalledTimes(1)
    expect(cameraMock).toHaveBeenCalledTimes(1)
    expect(galeriaMock).not.toHaveBeenCalled()
  })

  it('não abre a câmera com a permissão negada', async () => {
    permissaoMock.mockResolvedValue({ granted: false } as never)

    await expect(escolherFoto('camera')).resolves.toEqual({ tipo: 'sem-permissao' })

    expect(cameraMock).not.toHaveBeenCalled()
  })

  it('abre a galeria sem pedir permissão', async () => {
    await expect(escolherFoto('galeria')).resolves.toEqual({ tipo: 'foto', foto: { uri: 'file:///ajustada.jpg' } })

    expect(permissaoMock).not.toHaveBeenCalled()
    expect(galeriaMock).toHaveBeenCalledTimes(1)
  })

  it.each(['camera', 'galeria'] as const)('pede o recorte quadrado na %s', async (origem) => {
    await escolherFoto(origem)

    const seletor = origem === 'camera' ? cameraMock : galeriaMock
    expect(seletor).toHaveBeenCalledWith({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 })
  })

  it.each(['camera', 'galeria'] as const)('devolve "cancelado" quando o usuário desiste da %s', async (origem) => {
    const seletor = origem === 'camera' ? cameraMock : galeriaMock
    seletor.mockResolvedValue({ canceled: true, assets: null })

    await expect(escolherFoto(origem)).resolves.toEqual({ tipo: 'cancelado' })

    expect(manipularMock).not.toHaveBeenCalled()
  })

  it('reduz a foto grande para 800 px de largura e salva em JPEG', async () => {
    await escolherFoto('galeria')

    expect(manipularMock).toHaveBeenCalledWith('file:///original.heic')
    expect(resize).toHaveBeenCalledWith({ width: 800 })
    expect(saveAsync).toHaveBeenCalledWith({ format: SaveFormat.JPEG, compress: 0.8 })
  })

  it('não aumenta a foto pequena, mas salva em JPEG', async () => {
    galeriaMock.mockResolvedValue(escolhida(640))

    await escolherFoto('galeria')

    expect(resize).not.toHaveBeenCalled()
    expect(saveAsync).toHaveBeenCalledWith({ format: SaveFormat.JPEG, compress: 0.8 })
  })

  it('devolve "erro" quando o ajuste da foto falha', async () => {
    renderAsync.mockRejectedValue(new Error('imagem corrompida'))

    await expect(escolherFoto('galeria')).resolves.toEqual({ tipo: 'erro' })
  })

  it('devolve "erro" quando o seletor falha', async () => {
    cameraMock.mockRejectedValue(new Error('câmera indisponível'))

    await expect(escolherFoto('camera')).resolves.toEqual({ tipo: 'erro' })
  })
})
