import { render, screen } from '@testing-library/react-native'
import { cores } from '@/styles/tema'
import { SeloFidelidade } from './SeloFidelidade'

describe('SeloFidelidade', () => {
  it('mostra o presente branco num círculo dourado escondido do leitor de tela', async () => {
    await render(<SeloFidelidade />)

    expect(screen.queryByTestId('selo-fidelidade')).not.toBeOnTheScreen()
    const selo = screen.getByTestId('selo-fidelidade', { includeHiddenElements: true })
    expect(selo).toHaveStyle({ width: 30, height: 30, borderRadius: 15, backgroundColor: cores.ouro })
    expect(screen.getByTestId('icone-presente', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('usa o tamanho informado', async () => {
    await render(<SeloFidelidade tamanho={40} />)

    expect(screen.getByTestId('selo-fidelidade', { includeHiddenElements: true })).toHaveStyle({
      width: 40,
      height: 40,
      borderRadius: 20,
    })
  })
})
