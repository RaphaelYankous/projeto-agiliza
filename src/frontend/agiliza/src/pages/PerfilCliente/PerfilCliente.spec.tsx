import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { describe, expect, it } from 'vitest'
import { FotoPerfilProvider } from '../../contexts/FotoPerfilProvider'
import { renderizarComRotas } from '../../test/renderizar'
import { API, servidor } from '../../test/servidor'
import { criarToken } from '../../test/token'
import { PerfilCliente } from './PerfilCliente'

function responder({ foto = null as string | null } = {}) {
  servidor.use(
    http.get(`${API}/usuarios/me/foto`, () => HttpResponse.json({ foto })),
    http.get(`${API}/meu-perfil-cliente`, () => HttpResponse.json({ nome: 'João', sobrenome: 'Silva', email: 'joao@email.com' })),
  )
}

const renderizar = () =>
  renderizarComRotas(
    <Route path="/cliente/perfil" element={<FotoPerfilProvider><PerfilCliente /></FotoPerfilProvider>} />,
    { rota: '/cliente/perfil', token: criarToken({ perfil: 'cliente', email: 'joao@email.com' }) },
  )

describe('Perfil do cliente', () => {
  it('mostra os dados do perfil sem o cartão agregado de pontos', async () => {
    responder()
    renderizar()

    expect(await screen.findByRole('heading', { name: 'João Silva' })).toBeInTheDocument()
    expect(screen.getByText('joao@email.com')).toBeInTheDocument()
    expect(screen.queryByText('Pontos de fidelidade')).not.toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('mostra a foto do menu quando o cliente tem uma', async () => {
    responder({ foto: 'data:image/png;base64,AAA' })
    renderizar()

    expect(await screen.findByRole('img', { name: 'Sua foto de perfil' })).toHaveAttribute('src', 'data:image/png;base64,AAA')
  })

  it('leva para o Fale Conosco pela opção Ajuda', async () => {
    responder()
    renderizar()

    await screen.findByRole('heading', { name: 'João Silva' })
    expect(screen.getByRole('link', { name: 'Ajuda' })).toHaveAttribute('href', '/fale-conosco')
  })

  it('avisa quando o perfil não carrega', async () => {
    responder()
    servidor.use(
      http.get(`${API}/meu-perfil-cliente`, () => HttpResponse.json({}, { status: 500 })),
    )
    renderizar()

    expect(await screen.findByText('Não foi possível carregar seu perfil. Verifique sua conexão e tente novamente.')).toBeInTheDocument()
  })
})
