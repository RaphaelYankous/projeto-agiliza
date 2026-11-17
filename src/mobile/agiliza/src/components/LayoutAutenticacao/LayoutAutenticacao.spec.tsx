import { render, screen, within } from '@testing-library/react-native'
import { createRef } from 'react'
import { Text, type ScrollViewInstance } from 'react-native'
import { LayoutAutenticacao } from './LayoutAutenticacao'

describe('LayoutAutenticacao', () => {
  it('mostra a logo, a frase e o título', async () => {
    await render(
      <LayoutAutenticacao titulo="Entrar">
        <Text>conteúdo</Text>
      </LayoutAutenticacao>,
    )

    expect(screen.getByRole('image', { name: 'Agiliza' })).toBeOnTheScreen()
    expect(screen.getByText('Agende seu horário em segundos')).toBeOnTheScreen()
    expect(screen.getByRole('header', { name: 'Entrar' })).toBeOnTheScreen()
  })

  it('coloca o conteúdo numa área rolável que se ajusta ao teclado', async () => {
    await render(
      <LayoutAutenticacao titulo="Entrar">
        <Text>conteúdo</Text>
      </LayoutAutenticacao>,
    )

    const evitarTeclado = screen.getByTestId('evitar-teclado')
    const rolagem = within(evitarTeclado).getByTestId('rolagem-autenticacao')
    expect(within(rolagem).getByText('conteúdo')).toBeOnTheScreen()
  })

  it('entrega a área rolável pelo ref', async () => {
    const ref = createRef<ScrollViewInstance>()

    await render(
      <LayoutAutenticacao titulo="Entrar" ref={ref}>
        <Text>conteúdo</Text>
      </LayoutAutenticacao>,
    )

    expect(ref.current?.scrollTo).toEqual(expect.any(Function))
  })
})
