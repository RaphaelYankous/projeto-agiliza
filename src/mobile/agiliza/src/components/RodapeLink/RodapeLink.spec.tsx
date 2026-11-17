import { render, screen } from '@testing-library/react-native'
import { RodapeLink } from './RodapeLink'

describe('RodapeLink', () => {
  it('mostra o texto e o link com o rótulo pedido', async () => {
    await render(<RodapeLink texto="Novo por aqui?" rotuloLink="Criar conta" href="/cadastro" />)

    expect(screen.getByText(/Novo por aqui\?/)).toBeOnTheScreen()
    expect(screen.getByRole('link', { name: 'Criar conta' })).toBeEnabled()
  })
})
