import { render, screen } from '@testing-library/react-native'
import { cores } from '@/styles/tema'
import { Etiqueta } from './Etiqueta'

describe('Etiqueta', () => {
  it('mostra o texto', async () => {
    await render(<Etiqueta>Corte feminino</Etiqueta>)

    expect(screen.getByText('Corte feminino')).toBeOnTheScreen()
  })

  it('usa o rótulo para os leitores de tela quando informado', async () => {
    await render(<Etiqueta rotulo="Mais 2 serviços">+2</Etiqueta>)

    expect(screen.getByLabelText('Mais 2 serviços')).toHaveTextContent('+2')
  })

  it('usa o fundo neutro e o texto escuro por padrão', async () => {
    await render(<Etiqueta>Em breve</Etiqueta>)

    expect(screen.getByText('Em breve')).toHaveStyle({ backgroundColor: cores.neutro, color: cores.texto })
  })

  it.each([
    ['sucesso', cores.sucessoFundo, cores.sucesso],
    ['perigo', cores.perigoFundo, cores.perigo],
    ['neutro', cores.neutro, cores.textoSuave],
  ] as const)('usa as cores da variante %s', async (variante, fundo, texto) => {
    await render(<Etiqueta variante={variante}>Aberto agora</Etiqueta>)

    expect(screen.getByText('Aberto agora')).toHaveStyle({ backgroundColor: fundo, color: texto })
  })
})
