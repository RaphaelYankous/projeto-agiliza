import { fireEvent, render, screen } from '@testing-library/react-native'
import { cores } from '@/styles/tema'
import { BotaoIcone } from './BotaoIcone'

describe('BotaoIcone', () => {
  it('é anunciado pelo rótulo e chama onPress ao ser tocado', async () => {
    const aoTocar = jest.fn()
    await render(<BotaoIcone icone="lapis" rotulo="Editar prêmio" onPress={aoTocar} />)

    await fireEvent.press(screen.getByRole('button', { name: 'Editar prêmio' }))

    expect(aoTocar).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('icone-lapis', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('desenha o ícone em vermelho na variante perigo', async () => {
    await render(<BotaoIcone icone="lixeira" rotulo="Excluir prêmio" variante="perigo" />)

    expect(screen.getByTestId('icone-lixeira', { includeHiddenElements: true })).toHaveProp('stroke', cores.perigo)
  })

  it('não chama onPress quando desabilitado', async () => {
    const aoTocar = jest.fn()
    await render(<BotaoIcone icone="lapis" rotulo="Editar prêmio" onPress={aoTocar} desabilitado />)

    const botao = screen.getByRole('button', { name: 'Editar prêmio' })
    await fireEvent.press(botao)

    expect(botao).toBeDisabled()
    expect(aoTocar).not.toHaveBeenCalled()
  })
})
