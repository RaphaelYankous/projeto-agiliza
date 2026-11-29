import { fireEvent, render, screen } from '@testing-library/react-native'
import { ImagemComReserva } from './ImagemComReserva'

describe('ImagemComReserva', () => {
  it('mostra a imagem com o rótulo', async () => {
    await render(<ImagemComReserva uri="https://exemplo/foto.jpg" rotulo="Foto do salão" tamanhoIcone={24} />)

    expect(screen.getByRole('image', { name: 'Foto do salão' })).toHaveProp('source', [
      { uri: 'https://exemplo/foto.jpg' },
    ])
    expect(screen.queryByTestId('icone-loja', { includeHiddenElements: true })).not.toBeOnTheScreen()
  })

  it('mostra o ícone de loja sem URL', async () => {
    await render(<ImagemComReserva uri={null} rotulo="Foto do salão" tamanhoIcone={24} />)

    expect(screen.queryByRole('image')).not.toBeOnTheScreen()
    expect(screen.getByTestId('icone-loja', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('mostra o ícone de loja quando a imagem falha ao carregar', async () => {
    await render(<ImagemComReserva uri="https://exemplo/foto.jpg" rotulo="Foto do salão" tamanhoIcone={24} />)

    await fireEvent(screen.getByRole('image'), 'error', { nativeEvent: { error: 'falhou' } })

    expect(screen.queryByRole('image')).not.toBeOnTheScreen()
    expect(screen.getByTestId('icone-loja', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('tenta de novo quando recebe outra URL depois de uma falha', async () => {
    await render(<ImagemComReserva uri="https://exemplo/foto.jpg" rotulo="Foto do salão" tamanhoIcone={24} />)
    await fireEvent(screen.getByRole('image'), 'error', { nativeEvent: { error: 'falhou' } })

    await screen.rerender(<ImagemComReserva uri="https://exemplo/nova.jpg" rotulo="Foto do salão" tamanhoIcone={24} />)

    expect(screen.getByRole('image', { name: 'Foto do salão' })).toHaveProp('source', [
      { uri: 'https://exemplo/nova.jpg' },
    ])
  })

  it('usa o enquadramento informado', async () => {
    await render(
      <ImagemComReserva uri="https://exemplo/foto.jpg" rotulo="Foto do salão" tamanhoIcone={24} contentFit="contain" />,
    )

    expect(screen.getByRole('image', { name: 'Foto do salão' })).toHaveProp('contentFit', 'contain')
  })

  it('avisa quando a imagem falha ao carregar', async () => {
    const aoFalhar = jest.fn()
    await render(
      <ImagemComReserva uri="https://exemplo/foto.jpg" rotulo="Foto do salão" tamanhoIcone={24} aoFalhar={aoFalhar} />,
    )

    await fireEvent(screen.getByRole('image'), 'error', { nativeEvent: { error: 'falhou' } })

    expect(aoFalhar).toHaveBeenCalledTimes(1)
  })
})
