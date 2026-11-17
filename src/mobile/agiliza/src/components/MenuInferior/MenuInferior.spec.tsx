import { fireEvent, render, screen } from '@testing-library/react-native'
import { MenuInferior, type OpcaoMenu } from './MenuInferior'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

function criarOpcoes(): OpcaoMenu[] {
  return [
    { rotulo: 'Escolher da galeria', aoEscolher: jest.fn() },
    { rotulo: 'Remover foto', aoEscolher: jest.fn(), perigo: true },
  ]
}

describe('MenuInferior', () => {
  it('mostra as opções e "Cancelar" por último quando visível', async () => {
    await render(<MenuInferior visivel aoFechar={jest.fn()} opcoes={criarOpcoes()} />)

    const [primeiro, segundo, terceiro] = screen.getAllByRole('button')
    expect(primeiro).toHaveTextContent('Escolher da galeria')
    expect(segundo).toHaveTextContent('Remover foto')
    expect(terceiro).toHaveTextContent('Cancelar')
  })

  it('não mostra nada quando não está visível', async () => {
    await render(<MenuInferior visivel={false} aoFechar={jest.fn()} opcoes={criarOpcoes()} />)

    expect(screen.queryByRole('button', { name: 'Escolher da galeria' })).not.toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeOnTheScreen()
  })

  it('mostra a opção de perigo em vermelho', async () => {
    await render(<MenuInferior visivel aoFechar={jest.fn()} opcoes={criarOpcoes()} />)

    expect(screen.getByText('Remover foto')).toHaveStyle({ color: '#c62828' })
    expect(screen.getByText('Escolher da galeria')).not.toHaveStyle({ color: '#c62828' })
  })

  it('fecha o menu e depois chama a ação da opção tocada', async () => {
    const ordem: string[] = []
    const aoFechar = jest.fn(() => ordem.push('fechar'))
    const opcoes = criarOpcoes()
    jest.mocked(opcoes[0].aoEscolher).mockImplementation(() => ordem.push('escolher'))
    await render(<MenuInferior visivel aoFechar={aoFechar} opcoes={opcoes} />)

    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

    expect(ordem).toEqual(['fechar', 'escolher'])
    expect(opcoes[1].aoEscolher).not.toHaveBeenCalled()
  })

  it.each(['Cancelar', 'Fechar painel'])('"%s" só fecha o menu', async (rotulo) => {
    const aoFechar = jest.fn()
    const opcoes = criarOpcoes()
    await render(<MenuInferior visivel aoFechar={aoFechar} opcoes={opcoes} />)

    await fireEvent.press(screen.getByRole('button', { name: rotulo }))

    expect(aoFechar).toHaveBeenCalledTimes(1)
    opcoes.forEach((opcao) => expect(opcao.aoEscolher).not.toHaveBeenCalled())
  })
})
