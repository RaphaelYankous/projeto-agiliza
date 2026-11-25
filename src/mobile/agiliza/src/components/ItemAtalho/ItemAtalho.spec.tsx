import { fireEvent, render, screen } from '@testing-library/react-native'
import { ItemAtalho } from './ItemAtalho'

describe('ItemAtalho', () => {
  it('mostra o rótulo, o ícone e a seta', async () => {
    await render(<ItemAtalho icone="pessoas" rotulo="Profissionais" />)

    expect(screen.getByRole('button', { name: 'Profissionais' })).toHaveTextContent('Profissionais')
    expect(screen.getByTestId('icone-pessoas', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.getByTestId('icone-seta-direita', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('chama o onPress ao tocar', async () => {
    const onPress = jest.fn()
    await render(<ItemAtalho icone="pessoas" rotulo="Profissionais" onPress={onPress} />)

    await fireEvent.press(screen.getByRole('button', { name: 'Profissionais' }))

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('mostra a descrição e anuncia o estado de expansão', async () => {
    await render(<ItemAtalho icone="estrela" rotulo="Avaliações recebidas" descricao="Veja os comentários dos clientes" expandido />)
    const item = screen.getByRole('button', { name: 'Avaliações recebidas' })
    expect(item).toHaveProp('accessibilityState', { expanded: true })
    expect(item).toHaveProp('accessibilityHint', 'Veja os comentários dos clientes')
    expect(screen.getByText('Veja os comentários dos clientes')).toBeOnTheScreen()
  })

  it('fica desabilitado, mostra a etiqueta no lugar da seta e ignora o toque', async () => {
    const onPress = jest.fn()
    await render(<ItemAtalho icone="loja" rotulo="Fotos" desabilitado etiqueta="Em breve" onPress={onPress} />)

    const item = screen.getByRole('button', { name: 'Fotos, Em breve' })
    expect(item).toBeDisabled()
    expect(screen.getByText('Em breve')).toBeOnTheScreen()
    expect(screen.queryByTestId('icone-seta-direita', { includeHiddenElements: true })).not.toBeOnTheScreen()

    await fireEvent.press(item)
    expect(onPress).not.toHaveBeenCalled()
  })
})
