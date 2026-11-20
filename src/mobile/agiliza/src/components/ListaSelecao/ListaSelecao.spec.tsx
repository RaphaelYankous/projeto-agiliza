import { fireEvent, render, screen } from '@testing-library/react-native'
import { useState } from 'react'
import { ListaSelecao } from './ListaSelecao'

const OPCOES = [
  { valor: 'srv-1', rotulo: 'Corte feminino', detalhe: 'R$ 80,00' },
  { valor: 'srv-2', rotulo: 'Escova', detalhe: 'R$ 50,00' },
  { valor: 'srv-3', rotulo: 'Coloração', detalhe: 'R$ 120,00' },
]

function ListaControlada({ inicial = [] as string[] }) {
  const [valores, setValores] = useState(inicial)
  return <ListaSelecao rotulo="Serviços" opcoes={OPCOES} valores={valores} aoAlterar={setValores} />
}

describe('ListaSelecao', () => {
  it('mostra o rótulo e cada opção como caixa de seleção com o detalhe ao lado', async () => {
    await render(<ListaSelecao rotulo="Serviços" opcoes={OPCOES} valores={['srv-2']} aoAlterar={jest.fn()} />)

    expect(screen.getByText('Serviços')).toBeOnTheScreen()
    expect(screen.getAllByRole('checkbox')).toHaveLength(3)
    expect(screen.getByRole('checkbox', { name: 'Corte feminino R$ 80,00' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Escova R$ 50,00' })).toBeChecked()
    expect(screen.getAllByTestId('icone-confirmar', { includeHiddenElements: true })).toHaveLength(1)
  })

  it('marca várias opções e desmarca a que for tocada de novo', async () => {
    await render(<ListaControlada />)

    await fireEvent.press(screen.getByRole('checkbox', { name: /Corte feminino/ }))
    await fireEvent.press(screen.getByRole('checkbox', { name: /Coloração/ }))

    expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(2)

    await fireEvent.press(screen.getByRole('checkbox', { name: /Corte feminino/ }))

    expect(screen.getByRole('checkbox', { name: /Corte feminino/ })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /Coloração/ })).toBeChecked()
  })

  it('chama aoAlterar com a lista nova de valores', async () => {
    const aoAlterar = jest.fn()
    await render(<ListaSelecao rotulo="Serviços" opcoes={OPCOES} valores={['srv-1']} aoAlterar={aoAlterar} />)

    await fireEvent.press(screen.getByRole('checkbox', { name: /Escova/ }))

    expect(aoAlterar).toHaveBeenCalledWith(['srv-1', 'srv-2'])
  })

  it('mostra a mensagem de erro embaixo da lista', async () => {
    await render(
      <ListaSelecao
        rotulo="Serviços"
        opcoes={OPCOES}
        valores={[]}
        aoAlterar={jest.fn()}
        erro="Selecione ao menos um serviço."
      />,
    )

    expect(screen.getByText('Selecione ao menos um serviço.')).toBeOnTheScreen()
  })
})
