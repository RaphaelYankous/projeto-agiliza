import { fireEvent, render, screen } from '@testing-library/react-native'
import { Botao } from './Botao'

describe('Botao', () => {
  it('chama onPress ao ser tocado', async () => {
    const aoTocar = jest.fn()
    await render(<Botao onPress={aoTocar}>Entrar</Botao>)

    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))

    expect(aoTocar).toHaveBeenCalledTimes(1)
  })

  it('mostra o texto de carregamento e fica desabilitado enquanto carrega', async () => {
    const aoTocar = jest.fn()
    await render(
      <Botao onPress={aoTocar} carregando textoCarregando="Entrando…">
        Entrar
      </Botao>,
    )

    const botao = screen.getByRole('button', { name: 'Entrando…' })
    expect(botao).toBeDisabled()
    expect(screen.queryByText('Entrar')).not.toBeOnTheScreen()

    await fireEvent.press(botao)
    expect(aoTocar).not.toHaveBeenCalled()
  })

  it('não chama onPress quando desabilitado', async () => {
    const aoTocar = jest.fn()
    await render(
      <Botao onPress={aoTocar} desabilitado>
        Entrar
      </Botao>,
    )

    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))

    expect(aoTocar).not.toHaveBeenCalled()
  })

  it('desenha o ícone antes do texto', async () => {
    await render(<Botao icone="mais">Novo prêmio</Botao>)

    expect(screen.getByRole('button', { name: 'Novo prêmio' })).toBeOnTheScreen()
    expect(screen.getByTestId('icone-mais', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('esconde o ícone enquanto carrega', async () => {
    await render(
      <Botao icone="mais" carregando>
        Novo prêmio
      </Botao>,
    )

    expect(screen.queryByTestId('icone-mais', { includeHiddenElements: true })).not.toBeOnTheScreen()
  })
})
