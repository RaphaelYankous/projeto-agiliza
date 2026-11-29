// Canais de suporte do Agiliza. Para trocar o e-mail, o número ou os textos, altere só este arquivo.
// A web tem uma cópia em src/frontend/agiliza/src/pages/FaleConosco/contato.ts: mantenha as duas iguais.

export const EMAIL_SUPORTE = 'agiliza.puc@gmail.com'

// Formato do wa.me: só dígitos, com o código do país (55) e o DDD (31).
export const WHATSAPP_SUPORTE = '5531993790633'
export const WHATSAPP_SUPORTE_EXIBICAO = '(31) 99379-0633'

export const ASSUNTO_EMAIL = 'Fale Conosco - Agiliza'
export const MENSAGEM_WHATSAPP = 'Olá, equipe Agiliza! Gostaria de falar com o suporte.'

export const linkEmail = () => `mailto:${EMAIL_SUPORTE}?subject=${encodeURIComponent(ASSUNTO_EMAIL)}`

export const linkWhatsApp = () => `https://wa.me/${WHATSAPP_SUPORTE}?text=${encodeURIComponent(MENSAGEM_WHATSAPP)}`
