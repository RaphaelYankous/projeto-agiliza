import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route, useLocation } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { renderizarComRotas } from '../../test/renderizar'
import { API, servidor } from '../../test/servidor'
import { Estabelecimento } from '.'

const DETALHE = {
  id: 'est-1',
  nome: 'Barbearia do Pedro',
  razaoSocial: 'Pedro LTDA',
  email: 'contato@barbearia.com',
  endereco: 'Av. Afonso Pena, 1500',
  latitude: -19.92,
  longitude: -43.94,
  telefone: '31988881001',
  descricao: 'Cortes clássicos.',
  fidelidade: true,
  redeSocial: ['https://instagram.com/barbearia', 'javascript:alert(1)'],
  horarioAbertura: '09:00:00',
  horarioFechamento: '19:00:00',
  fotoAtualizadaEm: '2026-11-07T12:00:00.000Z',
}

const FOTOS = [
  { id: 'f1', criadaEm: '2026-11-01T10:00:00.000Z' },
  { id: 'f2', criadaEm: '2026-11-02T10:00:00.000Z' },
  { id: 'f3', criadaEm: '2026-11-03T10:00:00.000Z' },
]

const SERVICO = { id: 'serv-1', nome: 'Corte', duracao: 30, preco: 4000 }
const PROFISSIONAL = {
  id: 'prof-1',
  nome: 'Ângela',
  sobrenome: 'Ferreira',
  email: 'angela@email.com',
  foto: null,
  servicos: [{ id: 'serv-1', nome: 'Corte' }],
}

function responder({
  detalhe = DETALHE as object,
  fotos = FOTOS as object[],
  servicos = [] as object[],
  profissionais = [] as object[],
} = {}) {
  servidor.use(
    http.get(`${API}/estabelecimentos/est-1`, () => HttpResponse.json(detalhe)),
    http.get(`${API}/estabelecimentos/est-1/fotos`, () => HttpResponse.json(fotos)),
    http.get(`${API}/estabelecimentos/est-1/servicos`, () => HttpResponse.json(servicos)),
    http.get(`${API}/estabelecimentos/est-1/profissionais`, () => HttpResponse.json(profissionais)),
    http.get(`${API}/profissionais/prof-1/disponibilidades`, () =>
      HttpResponse.json([{ id: 'disp-1', diaSemana: 1, horaInicio: '09:00', horaFim: '18:00', ativo: true }]),
    ),
  )
}

function TelaDeHorarios() {
  const { pathname, search } = useLocation()
  return <p>Horários em {pathname + search}</p>
}

const renderizar = () =>
  renderizarComRotas(
    <>
      <Route path="/estabelecimentos/:id" element={<Estabelecimento />} />
      <Route path="/cliente/horarios" element={<TelaDeHorarios />} />
    </>,
    { rota: '/estabelecimentos/est-1' },
  )

describe('Detalhe do estabelecimento', () => {
  it('mostra a capa, os dados de contato e o selo de fidelidade', async () => {
    responder()
    renderizar()

    expect(screen.getByText('Carregando estabelecimento…')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1, name: 'Barbearia do Pedro' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Foto de Barbearia do Pedro' })).toHaveAttribute(
      'src',
      expect.stringContaining('/estabelecimentos/est-1/foto?v='),
    )
    expect(screen.getByText('Programa de fidelidade')).toBeInTheDocument()
    expect(screen.getByText('Cortes clássicos.')).toBeInTheDocument()
    expect(screen.getByText('09:00 às 19:00')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar para a busca' })).toHaveAttribute('href', '/buscar')
  })

  it('só transforma em link as redes sociais com endereço http ou https', async () => {
    responder()
    renderizar()

    expect(await screen.findByRole('link', { name: 'https://instagram.com/barbearia' })).toHaveAttribute('target', '_blank')
    expect(screen.getByText('javascript:alert(1)').tagName).toBe('SPAN')
  })

  it('mostra a galeria e amplia a foto clicada, com contador e navegação', async () => {
    responder()
    renderizar()

    const secao = await screen.findByRole('region', { name: 'Fotos' })
    await userEvent.click(within(secao).getByRole('button', { name: 'Ampliar foto 2 de 3' }))

    expect(await screen.findByText('2 de 3')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Foto 2 de 3 de Barbearia do Pedro' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Próxima' }))
    expect(await screen.findByText('3 de 3')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Próxima' }))
    expect(await screen.findByText('1 de 3')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    await vi.waitFor(() => expect(screen.queryByText('1 de 3')).not.toBeInTheDocument())
  })

  it('esconde a seção de fotos quando a galeria está vazia ou falha', async () => {
    responder({ fotos: [] })
    const { unmount } = renderizar()
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('region', { name: 'Fotos' })).not.toBeInTheDocument()
    unmount()

    responder()
    servidor.use(http.get(`${API}/estabelecimentos/est-1/fotos`, () => HttpResponse.json({}, { status: 500 })))
    renderizar()
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('region', { name: 'Fotos' })).not.toBeInTheDocument()
  })

  it('leva o estabelecimento, o profissional e o serviço para a tela de horários', async () => {
    responder({ servicos: [SERVICO], profissionais: [PROFISSIONAL] })
    renderizar()

    const botao = await screen.findByRole('button', { name: 'Agendar horário' })
    await userEvent.click(botao)

    expect(
      await screen.findByText('Horários em /cliente/horarios?estabelecimentoId=est-1&profissionalId=prof-1&servicoId=serv-1'),
    ).toBeInTheDocument()
  })

  it('mostra o erro e o link de volta quando o estabelecimento não carrega', async () => {
    responder()
    servidor.use(http.get(`${API}/estabelecimentos/est-1`, () => HttpResponse.json({}, { status: 500 })))
    renderizar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível concluir a busca agora.')
    expect(screen.getByRole('link', { name: 'Voltar para a busca' })).toBeInTheDocument()
  })
})
