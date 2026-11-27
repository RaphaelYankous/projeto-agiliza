import { render, screen } from '@testing-library/react-native'
import { cores } from '@/styles/tema'
import { TabelaDetalhes } from './TabelaDetalhes'

describe('TabelaDetalhes', () => {
  it('mostra cada rótulo com o seu valor, na ordem recebida', async () => {
    await render(
      <TabelaDetalhes
        detalhes={[
          { rotulo: 'Serviço', valor: 'Corte Clássico' },
          { rotulo: 'Desconto', valor: '30%' },
        ]}
      />,
    )

    expect(screen.getAllByText(/Serviço|Desconto|Corte Clássico|30%/).map((texto) => texto.props.children)).toEqual([
      'Serviço',
      'Corte Clássico',
      'Desconto',
      '30%',
    ])
  })

  it('destaca o valor quando pedido', async () => {
    await render(<TabelaDetalhes detalhes={[{ rotulo: 'Saldo', valor: '120 pts', destaque: true }]} />)

    expect(screen.getByText('120 pts')).toHaveStyle({ color: cores.ouroEscuro })
  })

  it('não desenha nada sem detalhes', async () => {
    await render(<TabelaDetalhes detalhes={[]} />)

    expect(screen.toJSON()).toBeNull()
  })
})
