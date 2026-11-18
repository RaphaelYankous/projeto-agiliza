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
})
