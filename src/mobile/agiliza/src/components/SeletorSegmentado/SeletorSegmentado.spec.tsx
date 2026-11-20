import { fireEvent, render, screen } from '@testing-library/react-native'
import { SeletorSegmentado } from './SeletorSegmentado'

const OPCOES = [
  { valor: 'cliente', rotulo: 'Cliente' },
  { valor: 'gestor', rotulo: 'Gestor de estabelecimento' },
] as const

describe('SeletorSegmentado', () => {
  it('mostra as opções e marca só a selecionada', async () => {
    await render(
      <SeletorSegmentado rotulo="Tipo de conta" opcoes={[...OPCOES]} valor="cliente" aoAlterar={jest.fn()} />,
    )

    expect(screen.getByRole('radio', { name: 'Cliente' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Gestor de estabelecimento' })).not.toBeChecked()
  })

  it('chama aoAlterar com o valor da opção tocada', async () => {
    const aoAlterar = jest.fn()
    await render(
      <SeletorSegmentado rotulo="Tipo de conta" opcoes={[...OPCOES]} valor="cliente" aoAlterar={aoAlterar} />,
    )

    await fireEvent.press(screen.getByRole('radio', { name: 'Gestor de estabelecimento' }))

    expect(aoAlterar).toHaveBeenCalledWith('gestor')
  })

  it('anuncia a opção pelo rótulo acessível quando ele é informado', async () => {
    await render(
      <SeletorSegmentado
        rotulo="Dia da semana"
        opcoes={[
          { valor: '0', rotulo: 'D', rotuloAcessivel: 'Domingo' },
          { valor: '1', rotulo: 'S', rotuloAcessivel: 'Segunda-feira' },
        ]}
        valor="1"
        aoAlterar={jest.fn()}
        formato="quadrado"
      />,
    )

    expect(screen.getByRole('radio', { name: 'Segunda-feira' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Domingo' })).not.toBeChecked()
    expect(screen.getByText('S')).toBeOnTheScreen()
  })

  it('usa cantos arredondados no formato quadrado e pílula por padrão', async () => {
    const opcoes = [{ valor: 'a', rotulo: 'A' }]
    await render(<SeletorSegmentado rotulo="Grupo" opcoes={opcoes} valor="a" aoAlterar={jest.fn()} />)
    expect(screen.getByRole('radio', { name: 'A' })).toHaveStyle({ borderRadius: 999 })

    await render(
      <SeletorSegmentado rotulo="Grupo" opcoes={opcoes} valor="a" aoAlterar={jest.fn()} formato="quadrado" />,
    )
    expect(screen.getByRole('radio', { name: 'A' })).toHaveStyle({ borderRadius: 10 })
  })
})
