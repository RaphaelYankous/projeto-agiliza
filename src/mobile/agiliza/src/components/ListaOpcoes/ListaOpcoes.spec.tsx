import { fireEvent, render, screen } from '@testing-library/react-native'
import { ListaOpcoes } from './ListaOpcoes'

const OPCOES = [
  { valor: 'srv-1', rotulo: 'Corte Clássico', detalhe: 'R$ 45,00' },
  { valor: 'srv-2', rotulo: 'Barba completa', detalhe: 'R$ 35,00' },
]

describe('ListaOpcoes', () => {
  it('mostra o rótulo, as opções com o detalhe e marca só a selecionada', async () => {
    await render(<ListaOpcoes rotulo="Serviço" opcoes={OPCOES} valor="srv-2" aoAlterar={jest.fn()} />)

    expect(screen.getByText('Serviço')).toBeOnTheScreen()
    expect(screen.getByText('R$ 45,00')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: /Corte Clássico/ })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: /Barba completa/ })).toBeChecked()
  })

  it('não marca nenhuma opção sem valor', async () => {
    await render(<ListaOpcoes rotulo="Serviço" opcoes={OPCOES} aoAlterar={jest.fn()} />)

    expect(screen.queryAllByRole('radio', { checked: true })).toHaveLength(0)
  })

  it('chama aoAlterar com o valor da opção tocada', async () => {
    const aoAlterar = jest.fn()
    await render(<ListaOpcoes rotulo="Serviço" opcoes={OPCOES} aoAlterar={aoAlterar} />)

    await fireEvent.press(screen.getByRole('radio', { name: /Barba completa/ }))

    expect(aoAlterar).toHaveBeenCalledWith('srv-2')
  })

  it('mostra a mensagem de erro embaixo da lista', async () => {
    await render(<ListaOpcoes rotulo="Serviço" opcoes={OPCOES} aoAlterar={jest.fn()} erro="Escolha um serviço." />)

    expect(screen.getByText('Escolha um serviço.')).toBeOnTheScreen()
  })

  it('mostra a imagem da opção quando ela tem foto', async () => {
    await render(
      <ListaOpcoes
        rotulo="Profissional"
        opcoes={[{ valor: 'prof-1', rotulo: 'Ana Silva', imagem: 'https://cdn.agiliza.dev/ana.jpg' }]}
        aoAlterar={jest.fn()}
      />,
    )

    expect(screen.getByTestId('foto-opcao-prof-1')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: 'Ana Silva' })).toBeOnTheScreen()
  })

  it('mostra o ícone de pessoa quando a opção não tem foto', async () => {
    await render(
      <ListaOpcoes
        rotulo="Profissional"
        opcoes={[{ valor: 'prof-1', rotulo: 'Ana Silva', imagem: null }]}
        aoAlterar={jest.fn()}
      />,
    )

    expect(screen.getByTestId('opcao-sem-foto-prof-1')).toBeOnTheScreen()
    expect(screen.queryByTestId('foto-opcao-prof-1')).not.toBeOnTheScreen()
  })

  it('não reserva espaço de imagem nas opções que não têm a propriedade', async () => {
    await render(<ListaOpcoes rotulo="Serviço" opcoes={OPCOES} aoAlterar={jest.fn()} />)

    expect(screen.queryByTestId(/opcao-sem-foto-/)).not.toBeOnTheScreen()
    expect(screen.queryByTestId(/foto-opcao-/)).not.toBeOnTheScreen()
  })

  it('mostra a opção desabilitada esmaecida, com o aviso, sem aceitar o toque', async () => {
    const aoAlterar = jest.fn()
    await render(
      <ListaOpcoes
        rotulo="Serviço"
        opcoes={[OPCOES[0], { ...OPCOES[1], desabilitada: true, aviso: 'Indisponível no momento' }]}
        aoAlterar={aoAlterar}
      />,
    )

    const desabilitada = screen.getByRole('radio', { name: /Barba completa/ })
    expect(desabilitada).toBeDisabled()
    expect(screen.getByText('Indisponível no momento')).toBeOnTheScreen()
    expect(screen.getByText('R$ 35,00')).toBeOnTheScreen()

    await fireEvent.press(desabilitada)

    expect(aoAlterar).not.toHaveBeenCalled()
    expect(screen.getByRole('radio', { name: /Corte Clássico/ })).toBeEnabled()
  })
})
