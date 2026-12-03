import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { PaginaAtual, renderizarComRotas } from '../../test/renderizar'
import { API, servidor } from '../../test/servidor'
import { criarToken } from '../../test/token'
import { Home } from '.'

vi.mock('./HomeCliente', () => ({ HomeCliente: () => <p>Home do cliente</p> }))

const renderizar = (perfil: string) =>
  renderizarComRotas(
    <>
      <Route path="/" element={<Home />} />
      <Route path="/gestor" element={<PaginaAtual nome="Painel" />} />
    </>,
    { token: criarToken({ perfil }) },
  )

describe('Início', () => {
  it('mostra a home do cliente para o cliente', () => {
    renderizar('cliente')

    expect(screen.getByText('Home do cliente')).toBeInTheDocument()
  })

  it('manda o gestor para o painel', () => {
    renderizar('gestor')

    expect(screen.getByText('Painel em /gestor como gestor')).toBeInTheDocument()
  })

  it('mostra ao profissional os atalhos do menu dele', async () => {
    servidor.use(http.get(`${API}/minha-agenda`, () => HttpResponse.json({ data: '', disponibilidades: [], bloqueios: [], agendamentos: [] })))
    renderizar('profissional')

    expect(screen.getByRole('heading', { name: 'Início' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Agenda.*Veja seus horários do dia/ })).toHaveAttribute('href', '/agenda')
    expect(screen.getByRole('link', { name: /Bloqueios/ })).toHaveAttribute('href', '/bloqueios')
    expect(screen.queryByRole('link', { name: /Início/ })).not.toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Nenhum atendimento hoje' })).toBeInTheDocument()
  })

  it('mostra ao profissional a linha do tempo de hoje com o próximo atendimento', async () => {
    servidor.use(http.get(`${API}/minha-agenda`, () => HttpResponse.json({
      data: '',
      disponibilidades: [],
      bloqueios: [],
      agendamentos: [
        { id: 'a1', horaInicio: '23:00', horaFim: '23:59', cliente: 'Camila Rocha', servico: 'Corte', status: 0 },
        { id: 'a2', horaInicio: '00:00', horaFim: '00:01', cliente: 'Cancelado', servico: 'Corte', status: 3 },
      ],
    })))
    renderizar('profissional')

    expect(await screen.findByText('Camila Rocha')).toBeInTheDocument()
    expect(screen.getByText('atendimentos hoje').previousSibling).toHaveTextContent('1')
    expect(screen.queryByText('Cancelado')).not.toBeInTheDocument()
  })
})
