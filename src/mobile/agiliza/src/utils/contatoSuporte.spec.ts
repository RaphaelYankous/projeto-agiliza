import { linkEmail, linkWhatsApp } from './contatoSuporte'

describe('contatoSuporte', () => {
  it('monta o e-mail para o suporte com o assunto preenchido', () => {
    expect(linkEmail()).toBe('mailto:agiliza.puc@gmail.com?subject=Fale%20Conosco%20-%20Agiliza')
  })

  it('monta o link do WhatsApp com a mensagem inicial', () => {
    expect(linkWhatsApp()).toBe(
      'https://wa.me/5531993790633?text=Ol%C3%A1%2C%20equipe%20Agiliza!%20Gostaria%20de%20falar%20com%20o%20suporte.',
    )
  })
})
