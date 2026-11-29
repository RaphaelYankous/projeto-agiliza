import { fireEvent, render, screen } from '@testing-library/react-native'
import { CarrosselFotos, type FotoCarrossel } from './CarrosselFotos'

const LARGURA = 300

function fotos(quantidade: number): FotoCarrossel[] {
  return Array.from({ length: quantidade }, (_, indice) => ({
    chave: `foto-${indice + 1}`,
    uri: `https://exemplo/foto-${indice + 1}.jpg`,
  }))
}

async function medir() {
  await fireEvent(screen.getByTestId('carrossel-fotos'), 'layout', {
    nativeEvent: { layout: { width: LARGURA, height: 168 } },
  })
}

async function deslizarAte(pagina: number, total = 3) {
  const lista = screen.getByTestId('carrossel-lista')
  await fireEvent(lista, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: LARGURA, height: 168 } } })
  await fireEvent.scroll(lista, {
    nativeEvent: {
      contentOffset: { x: LARGURA * pagina, y: 0 },
      contentSize: { width: LARGURA * total, height: 168 },
      layoutMeasurement: { width: LARGURA, height: 168 },
    },
  })
}

function indicador() {
  return screen.queryByText(/^\d+ de \d+$/, { includeHiddenElements: true })
}

describe('CarrosselFotos', () => {
  it('mostra os slides na ordem recebida, cada um com o rótulo da posição', async () => {
    await render(<CarrosselFotos fotos={fotos(3)} nome="Salão Bela" />)

    const imagens = screen.getAllByRole('image')
    expect(imagens.map((imagem) => imagem.props.accessibilityLabel)).toEqual([
      'Foto 1 de 3 de Salão Bela',
      'Foto 2 de 3 de Salão Bela',
      'Foto 3 de 3 de Salão Bela',
    ])
    expect(screen.getByRole('image', { name: 'Foto 2 de 3 de Salão Bela' })).toHaveProp('source', [
      { uri: 'https://exemplo/foto-2.jpg' },
    ])
  })

  it('passa uma foto por vez na horizontal', async () => {
    await render(<CarrosselFotos fotos={fotos(3)} nome="Salão Bela" />)
    await medir()

    expect(screen.getByTestId('carrossel-lista')).toHaveProp('horizontal', true)
    expect(screen.getByTestId('carrossel-lista')).toHaveProp('pagingEnabled', true)
    for (const slide of screen.getAllByTestId('carrossel-slide')) {
      expect(slide).toHaveStyle({ width: LARGURA })
    }
  })

  it('mostra só o ícone de loja, sem indicador, quando não há fotos', async () => {
    await render(<CarrosselFotos fotos={[]} nome="Salão Bela" />)

    expect(screen.queryByRole('image')).not.toBeOnTheScreen()
    expect(screen.getByTestId('icone-loja', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(indicador()).not.toBeOnTheScreen()
  })

  it('não mostra o indicador com uma foto só', async () => {
    await render(<CarrosselFotos fotos={fotos(1)} nome="Salão Bela" />)

    expect(screen.getByRole('image', { name: 'Foto 1 de 1 de Salão Bela' })).toBeOnTheScreen()
    expect(indicador()).not.toBeOnTheScreen()
  })

  it('mostra a posição atual a partir de duas fotos, escondida do leitor de tela', async () => {
    await render(<CarrosselFotos fotos={fotos(3)} nome="Salão Bela" />)

    expect(screen.getByText('1 de 3', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.queryByText('1 de 3')).not.toBeOnTheScreen()
  })

  it('atualiza o indicador ao deslizar', async () => {
    await render(<CarrosselFotos fotos={fotos(3)} nome="Salão Bela" />)
    await medir()

    await deslizarAte(1)

    expect(indicador()).toHaveTextContent('2 de 3')
  })

  it('acompanha cada foto ao deslizar várias vezes sem parar', async () => {
    await render(<CarrosselFotos fotos={fotos(5)} nome="Salão Bela" />)
    await medir()

    await deslizarAte(1, 5)
    expect(indicador()).toHaveTextContent('2 de 5')

    await deslizarAte(2, 5)
    expect(indicador()).toHaveTextContent('3 de 5')

    await deslizarAte(3, 5)
    expect(indicador()).toHaveTextContent('4 de 5')
  })

  it('troca só o slide que falhou pelo ícone de loja', async () => {
    await render(<CarrosselFotos fotos={fotos(3)} nome="Salão Bela" />)

    await fireEvent(screen.getByRole('image', { name: 'Foto 2 de 3 de Salão Bela' }), 'error', {
      nativeEvent: { error: 'falhou' },
    })

    expect(screen.queryByRole('image', { name: 'Foto 2 de 3 de Salão Bela' })).not.toBeOnTheScreen()
    expect(screen.getByTestId('icone-loja', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.getByRole('image', { name: 'Foto 1 de 3 de Salão Bela' })).toBeOnTheScreen()
    expect(screen.getByRole('image', { name: 'Foto 3 de 3 de Salão Bela' })).toHaveProp('source', [
      { uri: 'https://exemplo/foto-3.jpg' },
    ])
  })

  it('limita o indicador quando a lista diminui', async () => {
    await render(<CarrosselFotos fotos={fotos(5)} nome="Salão Bela" />)
    await medir()
    await deslizarAte(4, 5)

    await screen.rerender(<CarrosselFotos fotos={fotos(3)} nome="Salão Bela" />)

    expect(indicador()).toHaveTextContent('3 de 3')
  })

  it.each([0, 1, 11])('mantém a mesma proporção com %i fotos', async (quantidade) => {
    await render(<CarrosselFotos fotos={fotos(quantidade)} nome="Salão Bela" />)

    expect(screen.getByTestId('carrossel-fotos')).toHaveStyle({ aspectRatio: 16 / 9 })
  })
})
