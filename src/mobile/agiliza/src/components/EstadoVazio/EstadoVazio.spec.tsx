import { render, screen } from '@testing-library/react-native'
import { EstadoVazio } from './EstadoVazio'

describe('EstadoVazio', () => {
  it('mostra o ícone e o título', async () => {
    await render(<EstadoVazio icone="estrela" titulo="Nenhum prêmio cadastrado." />)

    expect(screen.getByText('Nenhum prêmio cadastrado.')).toBeOnTheScreen()
    expect(screen.getByTestId('icone-estrela', { includeHiddenElements: true })).toBeOnTheScreen()
  })
})
