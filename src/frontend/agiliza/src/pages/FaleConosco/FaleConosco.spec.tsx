import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route } from 'react-router'
import { describe, expect, it } from 'vitest'
import { PaginaAtual, renderizarComRotas } from '../../test/renderizar'
import { criarToken } from '../../test/token'
import { FaleConosco } from '.'

const renderizar = (perfil: string) =>
  renderizarComRotas(
    <>
      <Route path="/fale-conosco" element={<FaleConosco />} />
      <Route path="/cliente/perfil" element={<PaginaAtual nome="Perfil" />} />
      <Route path="/gestor/perfil" element={<PaginaAtual nome="Perfil" />} />
      <Route path="/perfil" element={<PaginaAtual nome="Perfil" />} />
    </>,
    { rota: '/fale-conosco', token: criarToken({ perfil }) },
  )

describe('Fale Conosco', () => {
  it('mostra o e-mail e o WhatsApp do suporte', () => {
    renderizar('cliente')

    expect(screen.getByRole('heading', { level: 1, name: 'Fale Conosco' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'E-mail' })).toBeInTheDocument()
    expect(screen.getByText('agiliza.puc@gmail.com')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'WhatsApp' })).toBeInTheDocument()
    expect(screen.getByText('(31) 99379-0633')).toBeInTheDocument()
  })

  it('abre o app de e-mail com o assunto preenchido', () => {
    renderizar('cliente')

    expect(screen.getByRole('link', { name: 'Enviar e-mail' })).toHaveAttribute(
      'href',
      'mailto:agiliza.puc@gmail.com?subject=Fale%20Conosco%20-%20Agiliza',
    )
  })

  it('abre o WhatsApp em uma nova aba com a mensagem inicial', () => {
    renderizar('cliente')

    const link = screen.getByRole('link', { name: 'Conversar no WhatsApp' })
    const destino = new URL(link.getAttribute('href')!)
    expect(destino.origin + destino.pathname).toBe('https://wa.me/5531993790633')
    expect(destino.searchParams.get('text')).toBe('Olá, equipe Agiliza! Gostaria de falar com o suporte.')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it.each([
    ['cliente', '/cliente/perfil'],
    ['gestor', '/gestor/perfil'],
    ['profissional', '/perfil'],
  ])('volta para o perfil do %s', async (perfil, caminho) => {
    renderizar(perfil)

    await userEvent.click(screen.getByRole('link', { name: 'Voltar ao perfil' }))

    expect(screen.getByText(`Perfil em ${caminho} como ${perfil}`)).toBeInTheDocument()
  })
})
