import { describe, expect, it } from 'vitest'
import { linkEmail, linkWhatsApp } from './contato'

describe('Contatos do suporte', () => {
  it('monta o e-mail para o suporte com o assunto preenchido', () => {
    expect(linkEmail()).toBe('mailto:agiliza.puc@gmail.com?subject=Fale%20Conosco%20-%20Agiliza')
  })

  it('monta o link do WhatsApp com a mensagem inicial', () => {
    const link = new URL(linkWhatsApp())

    expect(link.origin + link.pathname).toBe('https://wa.me/5531993790633')
    expect(link.searchParams.get('text')).toBe('Olá, equipe Agiliza! Gostaria de falar com o suporte.')
  })
})
