import { render, screen } from '@testing-library/react-native'
import { Icone, type NomeIcone } from './Icone'

describe('Icone', () => {
  it.each<NomeIcone>(['olho', 'olho-riscado', 'pessoa', 'lapis'])('desenha o ícone %s', async (nome) => {
    await render(<Icone nome={nome} />)

    expect(screen.getByTestId(`icone-${nome}`, { includeHiddenElements: true })).toBeOnTheScreen()
  })
})
