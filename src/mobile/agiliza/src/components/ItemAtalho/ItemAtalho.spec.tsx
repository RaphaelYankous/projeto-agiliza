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
})
