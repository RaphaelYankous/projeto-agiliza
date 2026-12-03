import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { estabelecimentoGestor } from '../../test/dados'
import { PaginaAtual, renderizarComRotas } from '../../test/renderizar'
import { API, meuEstabelecimento, servidor } from '../../test/servidor'
import { PainelGestor } from './Painel'

const rotas = (
  <>
    <Route path="/gestor" element={<PainelGestor />} />
    <Route path="/gestor/editar-estabelecimento" element={<PaginaAtual nome="Edição" />} />
    <Route path="/gestor/galeria" element={<PaginaAtual nome="Galeria" />} />
    <Route path="/gestor/criar-estabelecimento" element={<PaginaAtual nome="Criar" />} />
  </>
)

const renderizar = () => renderizarComRotas(rotas, { rota: '/gestor' })

const estatisticas = {
  periodo: { de: '2026-10-11', ate: '2026-11-09', dias: 30 },
  totais: {
    agendamentos: 12, concluidos: 10, faturamento: 90000, faturamentoPrevisto: 9000, ticketMedio: 9000,
    cancelamentos: 2, naoComparecimentos: 0, taxaCancelamento: 0.143, notaMedia: 4.8, totalAvaliacoes: 6,
    clientesNovos: 3, clientesRecorrentes: 7,
  },
  anterior: {
    agendamentos: 8, concluidos: 8, faturamento: 60000, faturamentoPrevisto: 0, ticketMedio: 7500,
    cancelamentos: 1, naoComparecimentos: 0, taxaCancelamento: 0.1, notaMedia: 4.5, totalAvaliacoes: 2,
  },
  serie: [
    { data: '2026-11-08', agendamentos: 5, concluidos: 4, faturamento: 36000 },
    { data: '2026-11-09', agendamentos: 7, concluidos: 6, faturamento: 54000 },
  ],
  topServicos: [{ id: 's1', nome: 'Corte', quantidade: 9, faturamento: 81000 }],
  profissionais: [{ id: 'p1', nome: 'Carla Souza', atendimentos: 10, faturamento: 90000, notaMedia: 4.8, totalAvaliacoes: 6 }],
  status: { pendentes: 2, concluidos: 10, cancelados: 2, naoCompareceu: 0 },
  mapaCalor: [{ diaSemana: 1, hora: 10, quantidade: 4 }],
}

function responderPainel({
  estabelecimento = estabelecimentoGestor(),
  servicos = 3,
  profissionais = 2,
  resumo = { servicosRealizados: 5, agendamentos: 11, faturamentoEstimado: 49500, agendamentosHoje: 1 },
}: {
  estabelecimento?: ReturnType<typeof estabelecimentoGestor> | null
  servicos?: number | 'erro'
  profissionais?: number
  resumo?: object | 'erro'
} = {}) {
  servidor.use(
    meuEstabelecimento(estabelecimento),
    http.get(`${API}/estabelecimentos/:id/servicos`, () =>
      servicos === 'erro' ? HttpResponse.json({}, { status: 500 }) : HttpResponse.json(Array(servicos).fill({})),
    ),
    http.get(`${API}/estabelecimentos/:id/profissionais`, () => HttpResponse.json(Array(profissionais).fill({}))),
    http.get(`${API}/estabelecimentos/meu/estatisticas`, () => HttpResponse.json(estatisticas)),
    http.get(`${API}/agendamentos/resumo/:id`, () =>
      resumo === 'erro' ? HttpResponse.json({}, { status: 500 }) : HttpResponse.json(resumo),
    ),
  )
}

describe('Painel do gestor', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 10, 9, 10, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('mostra o estabelecimento, o status de funcionamento e o resumo da operação', async () => {
    responderPainel()
    renderizar()

    expect(screen.getByRole('status')).toHaveTextContent('Carregando dados do estabelecimento...')
    const operacao = await screen.findByRole('region', { name: 'Resumo da operação' })

    expect(screen.getByRole('heading', { level: 1, name: 'Visão geral' })).toBeInTheDocument()
    expect(screen.getByText('Barbearia do Pedro')).toBeInTheDocument()
    expect(screen.getByText(/Aberto agora · 09:00–19:00/)).toBeInTheDocument()
    expect(within(operacao).getByText('3')).toBeInTheDocument()
    expect(within(operacao).getByText('2')).toBeInTheDocument()
    expect(within(operacao).getByText('Ativa')).toBeInTheDocument()
    expect(await within(operacao).findByText('1')).toBeInTheDocument()
    expect(within(operacao).getByRole('link', { name: 'Ver agenda' })).toHaveAttribute('href', '/gestor/agenda')
  })

  it('mostra "Fechado agora" fora do horário e a fidelidade desligada', async () => {
    vi.setSystemTime(new Date(2026, 10, 9, 20, 30))
    responderPainel({ estabelecimento: estabelecimentoGestor({ fidelidade: false }) })
    renderizar()

    expect(await screen.findByText('Desligada')).toBeInTheDocument()
    expect(screen.getByText(/Fechado agora/)).toBeInTheDocument()
  })

  it('usa "—" quando um total ou o resumo do dia não carregam', async () => {
    responderPainel({ servicos: 'erro', resumo: 'erro' })
    renderizar()

    const operacao = await screen.findByRole('region', { name: 'Resumo da operação' })
    await waitFor(() => expect(within(operacao).getAllByText('—')).toHaveLength(2))
  })

  it('convida a cadastrar um estabelecimento quando o gestor ainda não tem', async () => {
    responderPainel({ estabelecimento: null })
    renderizar()

    expect(await screen.findByRole('heading', { name: 'Nenhum estabelecimento vinculado' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar estabelecimento' }))
    expect(screen.getByText('Criar em /gestor/criar-estabelecimento')).toBeInTheDocument()
  })

  it('mostra o erro e carrega de novo ao clicar em "Tentar novamente"', async () => {
    responderPainel()
    servidor.use(http.get(`${API}/estabelecimentos/meu`, () => HttpResponse.json({}, { status: 500 }), { once: true }))
    renderizar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar o painel.')
    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByRole('region', { name: 'Resumo da operação' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('leva para a edição e para a galeria', async () => {
    responderPainel()
    const { unmount } = renderizar()
    await screen.findByRole('region', { name: 'Resumo da operação' })

    await userEvent.click(screen.getByRole('button', { name: 'Dados do estabelecimento' }))
    expect(screen.getByText(/^Edição em \/gestor\/editar-estabelecimento/)).toBeInTheDocument()
    unmount()

    renderizar()
    await screen.findByRole('region', { name: 'Resumo da operação' })
    await userEvent.click(screen.getByRole('button', { name: 'Fotos do estabelecimento' }))
    expect(screen.getByText('Galeria em /gestor/galeria')).toBeInTheDocument()
  })

  it('mostra o desempenho do período com variação, ranking e pico de horário', async () => {
    responderPainel()
    renderizar()

    const desempenho = await screen.findByRole('region', { name: 'Desempenho' })
    expect(await within(desempenho).findByText('Carla Souza')).toBeInTheDocument()
    expect(within(desempenho).getByText(/▲ 50%/)).toBeInTheDocument()
    expect(within(desempenho).getByText(/Seg às 10h/)).toBeInTheDocument()
    expect(within(desempenho).getByText('70% dos clientes do período já tinham vindo antes.')).toBeInTheDocument()
  })

  it('troca o período e busca as métricas de novo', async () => {
    const periodos: string[] = []
    responderPainel()
    servidor.use(http.get(`${API}/estabelecimentos/meu/estatisticas`, ({ request }) => {
      const url = new URL(request.url)
      periodos.push(`${url.searchParams.get('de')}..${url.searchParams.get('ate')}`)
      return HttpResponse.json(estatisticas)
    }))
    renderizar()
    await screen.findByText('Carla Souza')

    await userEvent.click(screen.getByRole('radio', { name: '7 dias' }))

    await waitFor(() => expect(periodos).toEqual(['2026-10-11..2026-11-09', '2026-11-03..2026-11-09']))
  })
})
