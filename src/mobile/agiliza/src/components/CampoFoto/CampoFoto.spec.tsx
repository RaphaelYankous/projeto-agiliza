import { fireEvent, render, screen } from '@testing-library/react-native'
import { Alert, Linking, Platform, type AlertButton } from 'react-native'
import { escolherFoto, type FotoEscolhida } from '@/services/fotoAparelho'
import { CampoFoto } from './CampoFoto'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/services/fotoAparelho', () => ({ escolherFoto: jest.fn() }))

const escolherMock = jest.mocked(escolherFoto)
const FOTO: FotoEscolhida = { uri: 'file:///ajustada.jpg' }

type Props = Partial<Parameters<typeof CampoFoto>[0]>

function criarProps(props: Props = {}) {
  return {
    rotulo: 'Escolher foto',
    aoEscolher: jest.fn(),
    aoRemover: jest.fn(),
    aoFalhar: jest.fn(),
    ...props,
  }
}

async function abrirMenu(rotulo = 'Escolher foto') {
  await fireEvent.press(screen.getByRole('button', { name: rotulo }))
}

describe('CampoFoto', () => {
  let alerta: jest.SpyInstance

  beforeEach(() => {
    escolherMock.mockReset()
    alerta = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
    jest.mocked(Linking.openSettings).mockClear()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('mostra o ícone de pessoa, a legenda e o botão de escolher a foto', async () => {
    await render(<CampoFoto {...criarProps()} />)

    expect(screen.getByTestId('icone-pessoa', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.getByText('Foto (opcional)')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Escolher foto' })).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Escolher da galeria' })).not.toBeOnTheScreen()
  })

  it('abre o menu com "Tirar foto", "Escolher da galeria" e "Cancelar", sem "Remover foto"', async () => {
    await render(<CampoFoto {...criarProps()} />)

    await abrirMenu()

    expect(screen.getByRole('button', { name: 'Tirar foto' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Escolher da galeria' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Remover foto' })).not.toBeOnTheScreen()
  })

  it('abre o menu ao tocar no círculo da foto', async () => {
    await render(<CampoFoto {...criarProps()} />)

    await fireEvent.press(screen.getByTestId('campo-foto-circulo'))

    expect(screen.getByRole('button', { name: 'Escolher da galeria' })).toBeOnTheScreen()
  })

  it('com foto, mostra a prévia e o menu tem "Remover foto", que chama aoRemover', async () => {
    const props = criarProps({ rotulo: 'Trocar foto', foto: FOTO })
    await render(<CampoFoto {...props} />)

    expect(screen.getByRole('image', { name: 'Prévia da sua foto' })).toBeOnTheScreen()
    expect(screen.queryByTestId('campo-foto-vazio')).not.toBeOnTheScreen()

    await abrirMenu('Trocar foto')
    await fireEvent.press(screen.getByRole('button', { name: 'Remover foto' }))

    expect(props.aoRemover).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: 'Remover foto' })).not.toBeOnTheScreen()
  })

  it('sem foto escolhida, mostra a foto atual e o menu não tem como removê-la', async () => {
    await render(<CampoFoto {...criarProps({ rotulo: 'Trocar foto', fotoAtual: 'https://cdn.agiliza.dev/carla.jpg' })} />)

    expect(screen.getByRole('image', { name: 'Foto atual' })).toHaveProp('source', [
      { uri: 'https://cdn.agiliza.dev/carla.jpg' },
    ])
    expect(screen.queryByTestId('campo-foto-vazio')).not.toBeOnTheScreen()

    await abrirMenu('Trocar foto')

    expect(screen.queryByRole('button', { name: 'Remover foto' })).not.toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Manter foto atual' })).not.toBeOnTheScreen()
  })

  it('com foto atual e foto escolhida, mostra a prévia e o menu tem "Manter foto atual", que chama aoRemover', async () => {
    const props = criarProps({ rotulo: 'Trocar foto', foto: FOTO, fotoAtual: 'https://cdn.agiliza.dev/carla.jpg' })
    await render(<CampoFoto {...props} />)

    expect(screen.getByRole('image', { name: 'Prévia da sua foto' })).toHaveProp('source', [{ uri: FOTO.uri }])

    await abrirMenu('Trocar foto')
    expect(screen.queryByRole('button', { name: 'Remover foto' })).not.toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Manter foto atual' }))

    expect(props.aoRemover).toHaveBeenCalledTimes(1)
  })

  it.each(['Cancelar', 'Fechar painel'])('"%s" fecha o menu sem mudar a foto', async (rotulo) => {
    const props = criarProps({ foto: FOTO })
    await render(<CampoFoto {...props} />)
    await abrirMenu()

    await fireEvent.press(screen.getByRole('button', { name: rotulo }))

    expect(screen.queryByRole('button', { name: 'Escolher da galeria' })).not.toBeOnTheScreen()
    expect(escolherMock).not.toHaveBeenCalled()
    expect(props.aoEscolher).not.toHaveBeenCalled()
    expect(props.aoRemover).not.toHaveBeenCalled()
  })

  it.each([
    ['Tirar foto', 'camera'],
    ['Escolher da galeria', 'galeria'],
  ])('"%s" usa a %s e entrega a foto', async (opcao, origem) => {
    escolherMock.mockResolvedValue({ tipo: 'foto', foto: FOTO })
    const props = criarProps()
    await render(<CampoFoto {...props} />)
    await abrirMenu()

    await fireEvent.press(screen.getByRole('button', { name: opcao }))

    expect(escolherMock).toHaveBeenCalledWith(origem)
    expect(props.aoEscolher).toHaveBeenCalledWith(FOTO)
  })

  it('não muda nada quando o usuário desiste', async () => {
    escolherMock.mockResolvedValue({ tipo: 'cancelado' })
    const props = criarProps({ foto: FOTO })
    await render(<CampoFoto {...props} />)
    await abrirMenu()

    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

    expect(props.aoEscolher).not.toHaveBeenCalled()
    expect(props.aoRemover).not.toHaveBeenCalled()
    expect(props.aoFalhar).not.toHaveBeenCalled()
    expect(alerta).not.toHaveBeenCalled()
  })

  it('avisa da câmera negada e "Abrir ajustes" abre os ajustes do aparelho', async () => {
    escolherMock.mockResolvedValue({ tipo: 'sem-permissao' })
    const props = criarProps()
    await render(<CampoFoto {...props} />)
    await abrirMenu()

    await fireEvent.press(screen.getByRole('button', { name: 'Tirar foto' }))

    expect(alerta).toHaveBeenCalledWith(
      'Acesso à câmera negado',
      'Para tirar a foto, libere o acesso à câmera nos ajustes do aparelho.',
      expect.any(Array),
    )
    const botoes: AlertButton[] = alerta.mock.calls[0][2]
    expect(botoes.map((botao) => botao.text)).toEqual(['Agora não', 'Abrir ajustes'])
    expect(Linking.openSettings).not.toHaveBeenCalled()

    botoes[1].onPress?.()

    expect(Linking.openSettings).toHaveBeenCalledTimes(1)
    expect(props.aoEscolher).not.toHaveBeenCalled()
  })

  it('avisa a tela quando não consegue usar a foto', async () => {
    escolherMock.mockResolvedValue({ tipo: 'erro' })
    const props = criarProps()
    await render(<CampoFoto {...props} />)
    await abrirMenu()

    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

    expect(props.aoFalhar).toHaveBeenCalledWith('Não foi possível usar esta foto. Escolha outra.')
    expect(props.aoEscolher).not.toHaveBeenCalled()
  })

  it('mostra o erro recebido embaixo do campo', async () => {
    await render(<CampoFoto {...criarProps({ erro: 'A foto deve ter no máximo 2 MB.' })} />)

    expect(screen.getByRole('alert')).toHaveTextContent('A foto deve ter no máximo 2 MB.')
  })

  it('no navegador, o menu não tem "Tirar foto"', async () => {
    jest.replaceProperty(Platform, 'OS', 'web')
    await render(<CampoFoto {...criarProps()} />)

    await abrirMenu()

    expect(screen.queryByRole('button', { name: 'Tirar foto' })).not.toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Escolher da galeria' })).toBeOnTheScreen()
  })

  it('mostra iniciais e permite ocultar a legenda no perfil', async () => {
    await render(<CampoFoto {...criarProps({ iniciais: 'cm', legenda: '' })} />)
    expect(screen.getByText('CM')).toBeOnTheScreen()
    expect(screen.queryByText('Foto (opcional)')).not.toBeOnTheScreen()
  })

  it('permite pedir a remoção da foto atual quando habilitado pela tela', async () => {
    const props = criarProps({ fotoAtual: 'data:image/jpeg;base64,foto', permitirRemoverFotoAtual: true })
    await render(<CampoFoto {...props} />)
    await abrirMenu()
    await fireEvent.press(screen.getByRole('button', { name: 'Remover foto' }))
    expect(props.aoRemover).toHaveBeenCalledTimes(1)
  })

  it('não abre o seletor enquanto está desabilitado', async () => {
    await render(<CampoFoto {...criarProps({ desabilitado: true })} />)
    expect(screen.getByRole('button', { name: 'Escolher foto' })).toBeDisabled()
    await fireEvent.press(screen.getByTestId('campo-foto-circulo'))
    expect(screen.queryByRole('button', { name: 'Escolher da galeria' })).not.toBeOnTheScreen()
  })
})
