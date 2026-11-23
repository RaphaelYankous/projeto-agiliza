import { render, screen } from '@testing-library/react-native'
import { Etiqueta } from './Etiqueta'

describe('Etiqueta', () => {
  it('mostra o texto', async () => {
    await render(<Etiqueta>Corte feminino</Etiqueta>)

    expect(screen.getByText('Corte feminino')).toBeOnTheScreen()
  })

  it('usa o rótulo para os leitores de tela quando informado', async () => {
    await render(<Etiqueta rotulo="Mais 2 serviços">+2</Etiqueta>)

    expect(screen.getByLabelText('Mais 2 serviços')).toHaveTextContent('+2')
  })
})
