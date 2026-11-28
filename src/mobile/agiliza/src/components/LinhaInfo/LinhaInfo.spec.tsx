import { render, screen } from '@testing-library/react-native'
import { LinhaInfo } from './LinhaInfo'

describe('LinhaInfo', () => {
  it('mostra o ícone e o valor, sem mostrar o rótulo', async () => {
    await render(<LinhaInfo icone="local" rotulo="Endereço" valor="Av. Afonso Pena, 1500" />)

    expect(screen.getByText('Av. Afonso Pena, 1500')).toBeOnTheScreen()
    expect(screen.getByTestId('icone-local', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.queryByText('Endereço')).not.toBeOnTheScreen()
  })

  it('anuncia o rótulo e o valor juntos', async () => {
    await render(<LinhaInfo icone="telefone" rotulo="Telefone" valor="(31) 99999-0000" />)

    expect(screen.getByLabelText('Telefone: (31) 99999-0000')).toBeOnTheScreen()
  })
})
