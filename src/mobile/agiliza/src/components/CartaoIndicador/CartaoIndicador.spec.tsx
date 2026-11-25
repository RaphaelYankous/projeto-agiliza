import { render, screen } from '@testing-library/react-native'
import { CartaoIndicador } from './CartaoIndicador'

describe('CartaoIndicador', () => {
  it('mostra o ícone, o valor e o rótulo', async () => {
    await render(<CartaoIndicador icone="tesoura" valor={14} rotulo="Serviços realizados no mês" />)

    expect(screen.getByText('14')).toBeOnTheScreen()
    expect(screen.getByText('Serviços realizados no mês')).toBeOnTheScreen()
    expect(screen.getByTestId('icone-tesoura', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('anuncia o rótulo e o valor juntos', async () => {
    await render(<CartaoIndicador icone="relogio" valor="R$ 620,00" rotulo="Faturamento estimado no mês" />)

    expect(screen.getByLabelText('Faturamento estimado no mês: R$ 620,00')).toBeOnTheScreen()
  })
})
