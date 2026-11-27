import { render, screen } from '@testing-library/react-native'
import { Text } from 'react-native'
import type { Premio } from '@/services/premiosService'
import { CartaoPremio } from './CartaoPremio'

const PREMIO: Premio = { id: 'p-1', desconto: 30, pontosNecessarios: 150, servico: { id: 'srv-1', nome: 'Corte Clássico' } }

describe('CartaoPremio', () => {
  it('mostra o desconto, o serviço e os pontos do prêmio', async () => {
    await render(<CartaoPremio premio={PREMIO} />)

    expect(screen.getByText('30% de desconto')).toBeOnTheScreen()
    expect(screen.getByText('Corte Clássico')).toBeOnTheScreen()
    expect(screen.getByText('150 pts')).toBeOnTheScreen()
    expect(screen.queryByTestId('premio-esmaecido')).not.toBeOnTheScreen()
  })

  it('mostra a ação recebida à direita', async () => {
    await render(<CartaoPremio premio={PREMIO} acao={<Text>Ação do prêmio</Text>} />)

    expect(screen.getByText('Ação do prêmio')).toBeOnTheScreen()
  })

  it('fica esmaecido quando pedido', async () => {
    await render(<CartaoPremio premio={PREMIO} esmaecido />)

    expect(screen.getByTestId('premio-esmaecido')).toHaveStyle({ opacity: 0.6 })
  })
})
