import { fireEvent, render, screen } from '@testing-library/react-native'
import { Alert, Linking, Platform, type AlertButton } from 'react-native'
import { escolherFoto, type FotoEscolhida } from '@/services/fotoAparelho'
import { AnexoFoto } from './AnexoFoto'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/services/fotoAparelho', () => ({ escolherFoto: jest.fn() }))

const escolherMock = jest.mocked(escolherFoto)
const FOTO: FotoEscolhida = { uri: 'file:///avaliacao.jpg' }

type Props = Partial<Parameters<typeof AnexoFoto>[0]>

function criarProps(props: Props = {}) {
  return {
    aoEscolher: jest.fn(),
    aoRemover: jest.fn(),
    aoFalhar: jest.fn(),
    ...props,
  }
}

describe('AnexoFoto', () => {
  let alerta: jest.SpyInstance

  beforeEach(() => {
    escolherMock.mockReset()
    alerta = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
    jest.mocked(Linking.openSettings).mockClear()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('mostra o botão quadrado "+ foto" e abre o menu com câmera e galeria', async () => {
    await render(<AnexoFoto {...criarProps()} />)

    await fireEvent.press(screen.getByRole('button', { name: '+ foto' }))

    expect(screen.getByRole('button', { name: 'Tirar foto' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Escolher da galeria' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Remover foto' })).not.toBeOnTheScreen()
  })

  it.each([
    ['Tirar foto', 'camera'],
    ['Escolher da galeria', 'galeria'],
  ])('"%s" usa a %s e entrega a foto escolhida', async (opcao, origem) => {
    escolherMock.mockResolvedValue({ tipo: 'foto', foto: FOTO })
    const props = criarProps()
    await render(<AnexoFoto {...props} />)

    await fireEvent.press(screen.getByRole('button', { name: '+ foto' }))
    await fireEvent.press(screen.getByRole('button', { name: opcao }))

    expect(escolherMock).toHaveBeenCalledWith(origem)
    expect(props.aoEscolher).toHaveBeenCalledWith(FOTO)
  })

  it('mostra a prévia da foto anexada e permite remover pelo botão da lixeira', async () => {
    const props = criarProps({ foto: FOTO })
    await render(<AnexoFoto {...props} />)

    expect(screen.getByRole('image', { name: 'Prévia da foto anexada' })).toHaveProp('source', [{ uri: FOTO.uri }])
    expect(screen.queryByRole('button', { name: '+ foto' })).not.toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'Remover foto' }))

    expect(props.aoRemover).toHaveBeenCalledTimes(1)
  })

  it('permite trocar ou remover a foto tocando na prévia', async () => {
    const props = criarProps({ foto: FOTO })
    await render(<AnexoFoto {...props} />)

    await fireEvent.press(screen.getByRole('button', { name: 'Trocar foto' }))
    expect(screen.getByRole('button', { name: 'Escolher da galeria' })).toBeOnTheScreen()
    const removerNoMenu = screen.getAllByRole('button', { name: 'Remover foto' })
    await fireEvent.press(removerNoMenu[removerNoMenu.length - 1])

    expect(props.aoRemover).toHaveBeenCalledTimes(1)
  })

  it('não muda nada quando o usuário cancela a seleção', async () => {
    escolherMock.mockResolvedValue({ tipo: 'cancelado' })
    const props = criarProps()
    await render(<AnexoFoto {...props} />)

    await fireEvent.press(screen.getByRole('button', { name: '+ foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

    expect(props.aoEscolher).not.toHaveBeenCalled()
    expect(props.aoFalhar).not.toHaveBeenCalled()
    expect(alerta).not.toHaveBeenCalled()
  })

  it('avisa quando o acesso à câmera é negado e oferece abrir ajustes', async () => {
    escolherMock.mockResolvedValue({ tipo: 'sem-permissao' })
    const props = criarProps()
    await render(<AnexoFoto {...props} />)

    await fireEvent.press(screen.getByRole('button', { name: '+ foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Tirar foto' }))

    expect(alerta).toHaveBeenCalledWith(
      'Acesso à câmera negado',
      'Para tirar a foto, libere o acesso à câmera nos ajustes do aparelho.',
      expect.any(Array),
    )
    const botoes: AlertButton[] = alerta.mock.calls[0][2]
    botoes[1].onPress?.()
    expect(Linking.openSettings).toHaveBeenCalledTimes(1)
  })

  it('chama aoFalhar quando não consegue processar a foto', async () => {
    escolherMock.mockResolvedValue({ tipo: 'erro' })
    const props = criarProps()
    await render(<AnexoFoto {...props} />)

    await fireEvent.press(screen.getByRole('button', { name: '+ foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

    expect(props.aoFalhar).toHaveBeenCalledWith('Não foi possível usar esta foto. Escolha outra.')
  })

  it('mostra o erro recebido como alerta', async () => {
    await render(<AnexoFoto {...criarProps({ erro: 'A foto deve ter no máximo 2 MB.' })} />)

    expect(screen.getByRole('alert')).toHaveTextContent('A foto deve ter no máximo 2 MB.')
  })

  it('omite "Tirar foto" no navegador', async () => {
    jest.replaceProperty(Platform, 'OS', 'web')
    await render(<AnexoFoto {...criarProps()} />)

    await fireEvent.press(screen.getByRole('button', { name: '+ foto' }))

    expect(screen.queryByRole('button', { name: 'Tirar foto' })).not.toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Escolher da galeria' })).toBeOnTheScreen()
  })

  it('desabilita ações quando está desabilitado', async () => {
    await render(<AnexoFoto {...criarProps({ desabilitado: true })} />)

    const botao = screen.getByRole('button', { name: '+ foto' })
    expect(botao).toBeDisabled()
    await fireEvent.press(botao)
    expect(screen.queryByRole('button', { name: 'Escolher da galeria' })).not.toBeOnTheScreen()
  })
})
