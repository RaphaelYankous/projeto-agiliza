import { fireEvent, render, screen } from '@testing-library/react-native'
import { GaleriaAmpliada } from './GaleriaAmpliada'

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default)

function fotos(quantidade: number) {
  return Array.from({ length: quantidade }, (_, indice) => ({
    chave: `foto-${indice + 1}`,
    uri: `https://exemplo/foto-${indice + 1}.jpg`,
  }))
}

async function abrir({
  quantidade = 3,
  indiceInicial = 1 as number | null,
  aoFechar = jest.fn(),
  aoFalhar = jest.fn(),
} = {}) {
  await render(
    <GaleriaAmpliada
      fotos={fotos(quantidade)}
      nome="Salão Bela"
      indiceInicial={indiceInicial}
      aoFechar={aoFechar}
      aoFalhar={aoFalhar}
    />,
  )
  return { aoFechar, aoFalhar }
}

async function irPara(indice: number) {
  await fireEvent(screen.getByTestId('visualizador'), 'irPara', indice)
}

describe('GaleriaAmpliada', () => {
  it('não mostra nada enquanto está fechada', async () => {
    await abrir({ indiceInicial: null })

    expect(screen.queryByTestId('visualizador')).not.toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Fechar' })).not.toBeOnTheScreen()
  })

  it('abre na foto escolhida, com todas as fotos na ordem e a foto inteira', async () => {
    await abrir({ indiceInicial: 1 })

    expect(screen.getByTestId('visualizador')).toHaveProp('data', fotos(3))
    expect(screen.getByRole('image', { name: 'Foto 2 de 3 de Salão Bela' })).toHaveProp('source', [
      { uri: 'https://exemplo/foto-2.jpg' },
    ])
    expect(screen.getByRole('image', { name: 'Foto 2 de 3 de Salão Bela' })).toHaveProp('contentFit', 'contain')
  })

  it('mostra o contador da foto atual e acompanha a troca', async () => {
    await abrir({ indiceInicial: 1 })

    expect(screen.getByText('2 de 3')).toBeOnTheScreen()

    await irPara(2)

    expect(screen.getByText('3 de 3')).toBeOnTheScreen()
    expect(screen.getByRole('image', { name: 'Foto 3 de 3 de Salão Bela' })).toBeOnTheScreen()
  })

  it('não mostra o contador com uma foto só', async () => {
    await abrir({ quantidade: 1, indiceInicial: 0 })

    expect(screen.getByRole('image', { name: 'Foto 1 de 1 de Salão Bela' })).toBeOnTheScreen()
    expect(screen.queryByText('1 de 1')).not.toBeOnTheScreen()
  })

  it('mostra o ícone de loja e avisa quando a foto falha', async () => {
    const { aoFalhar } = await abrir({ indiceInicial: 0 })

    await fireEvent(screen.getByRole('image'), 'error', { nativeEvent: { error: 'falhou' } })

    expect(screen.queryByRole('image')).not.toBeOnTheScreen()
    expect(screen.getByTestId('icone-loja', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(aoFalhar).toHaveBeenCalledWith('https://exemplo/foto-1.jpg')
  })

  it('fecha pelo botão "Fechar" informando a foto atual', async () => {
    const { aoFechar } = await abrir({ indiceInicial: 0 })
    await irPara(2)

    await fireEvent.press(screen.getByRole('button', { name: 'Fechar' }))

    expect(aoFechar).toHaveBeenCalledWith(2)
  })

  it('fecha pelo voltar do Android informando a foto atual', async () => {
    const { aoFechar } = await abrir({ indiceInicial: 1 })

    const [modal] = screen.container.queryAll((elemento) => typeof elemento.props.onRequestClose === 'function')
    await fireEvent(modal, 'requestClose')

    expect(aoFechar).toHaveBeenCalledWith(1)
  })

  it('fecha ao arrastar para baixo informando a foto atual', async () => {
    const { aoFechar } = await abrir({ indiceInicial: 0 })
    await irPara(1)

    await fireEvent(screen.getByTestId('visualizador'), 'dismiss')

    expect(aoFechar).toHaveBeenCalledWith(1)
  })

  it('mantém o zoom e o arrastar para fechar ligados', async () => {
    await abrir()

    const visualizador = screen.getByTestId('visualizador')
    expect(visualizador.props.enablePinchZoom).not.toBe(false)
    expect(visualizador.props.enableDoubleTapZoom).not.toBe(false)
    expect(visualizador.props.dismiss?.enabled).not.toBe(false)
  })
})
