import { fireEvent, render, screen } from '@testing-library/react-native'
import { Linking } from 'react-native'
import { ERRO_EMAIL, ERRO_WHATSAPP, FaleConosco } from './FaleConosco'

describe('FaleConosco', () => {
  let abrirLink: jest.SpyInstance

  beforeEach(() => {
    abrirLink = jest.spyOn(Linking, 'openURL').mockResolvedValue()
  })

  afterEach(() => {
    abrirLink.mockRestore()
  })

  it('mostra o e-mail e o WhatsApp do suporte', async () => {
    await render(<FaleConosco />)

    expect(screen.getByRole('header', { name: 'E-mail' })).toBeOnTheScreen()
    expect(screen.getByText('agiliza.puc@gmail.com')).toBeOnTheScreen()
    expect(screen.getByRole('header', { name: 'WhatsApp' })).toBeOnTheScreen()
    expect(screen.getByText('(31) 99379-0633')).toBeOnTheScreen()
  })

  it('abre o app de e-mail com o assunto preenchido', async () => {
    await render(<FaleConosco />)

    await fireEvent.press(screen.getByRole('button', { name: 'Enviar e-mail' }))

    expect(abrirLink).toHaveBeenCalledWith('mailto:agiliza.puc@gmail.com?subject=Fale%20Conosco%20-%20Agiliza')
  })

  it('abre o WhatsApp do suporte com a mensagem inicial', async () => {
    await render(<FaleConosco />)

    await fireEvent.press(screen.getByRole('button', { name: 'Conversar no WhatsApp' }))

    const destino = new URL(abrirLink.mock.calls[0][0])
    expect(destino.origin + destino.pathname).toBe('https://wa.me/5531993790633')
    expect(destino.searchParams.get('text')).toBe('Olá, equipe Agiliza! Gostaria de falar com o suporte.')
  })

  it.each([
    ['Enviar e-mail', ERRO_EMAIL],
    ['Conversar no WhatsApp', ERRO_WHATSAPP],
  ])('avisa quando o aparelho não consegue abrir "%s"', async (botao, mensagem) => {
    abrirLink.mockRejectedValue(new Error('Sem app para abrir o link'))
    await render(<FaleConosco />)

    await fireEvent.press(screen.getByRole('button', { name: botao }))

    expect(await screen.findByText(mensagem)).toBeOnTheScreen()
  })

  it('tira o aviso de erro quando a próxima tentativa funciona', async () => {
    abrirLink.mockRejectedValueOnce(new Error('Sem app de e-mail'))
    await render(<FaleConosco />)
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar e-mail' }))
    expect(await screen.findByText(ERRO_EMAIL)).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'Conversar no WhatsApp' }))

    expect(screen.queryByText(ERRO_EMAIL)).not.toBeOnTheScreen()
  })
})
