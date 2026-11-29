import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { describe, expect, it } from 'vitest'
import { STATUS_AGENDAMENTO, type AgendamentoDoCliente } from '../../services/agendamentosService'
import type { PontosNoEstabelecimento } from '../../services/fidelidadeService'
import { PaginaAtual, renderizarComRotas } from '../../test/renderizar'
import { API, servidor } from '../../test/servidor'
import { FidelidadeCliente } from '.'

const BARBEARIA_1: PontosNoEstabelecimento = {
  id: 'est-1',
  nome: 'Barbearia 1',
  foto: 'data:image/png;base64,AAA',
  fidelidade: true,
  pontos: 100,
}

const BARBEARIA_ZERO: PontosNoEstabelecimento = {
  id: 'est-2',
  nome: 'Barbearia 2',
  foto: null,
  fidelidade: true,
  pontos: 0,
}

const STUDIO_PAUSADO: PontosNoEstabelecimento = {
  id: 'est-3',
  nome: 'Studio 3',
  foto: null,
  fidelidade: false,
  pontos: 60,
}

const AGENDAMENTOS: AgendamentoDoCliente[] = [
  {
    id: 'ag-1',
    status: STATUS_AGENDAMENTO.CONCLUIDO,
    dataHoraInicio: new Date(2026, 9, 10, 10, 0).toISOString(),
    dataHoraFim: new Date(2026, 9, 10, 10, 30).toISOString(),
    clienteId: 'cli-1',
    servico: { id: 's0', nome: 'Barba' },
    profissional: { id: 'p1', nome: 'João', sobrenome: 'Silva' },
    estabelecimento: { id: 'est-1', nome: 'Barbearia 1' },
  },
  {
    id: 'ag-2',
    status: STATUS_AGENDAMENTO.CONCLUIDO,
    dataHoraInicio: new Date(2026, 10, 2, 14, 0).toISOString(),
    dataHoraFim: new Date(2026, 10, 2, 14, 30).toISOString(),
    clienteId: 'cli-1',
    servico: { id: 's1', nome: 'Corte' },
    profissional: { id: 'p1', nome: 'João', sobrenome: 'Silva' },
    estabelecimento: { id: 'est-1', nome: 'Barbearia 1' },
  },
  {
    id: 'ag-3',
    status: STATUS_AGENDAMENTO.CANCELADO,
    dataHoraInicio: new Date(2026, 10, 5, 14, 0).toISOString(),
    dataHoraFim: new Date(2026, 10, 5, 14, 30).toISOString(),
    clienteId: 'cli-1',
    servico: { id: 's2', nome: 'Sobrancelha' },
    profissional: { id: 'p1', nome: 'João', sobrenome: 'Silva' },
    estabelecimento: { id: 'est-1', nome: 'Barbearia 1' },
  },
]

function responder({
  pontos = [BARBEARIA_1, BARBEARIA_ZERO, STUDIO_PAUSADO],
  agendamentos = AGENDAMENTOS,
}: {
  pontos?: PontosNoEstabelecimento[]
  agendamentos?: AgendamentoDoCliente[]
} = {}) {
  servidor.use(
    http.get(`${API}/fidelidade/meus-pontos`, () => HttpResponse.json(pontos)),
    http.get(`${API}/agendamentos/meus`, () => HttpResponse.json(agendamentos)),
  )
}

const renderizar = () =>
  renderizarComRotas(
    <>
      <Route path="/cliente/fidelidade" element={<FidelidadeCliente />} />
      <Route
        path="/cliente/fidelidade/:estabelecimentoId"
        element={<PaginaAtual nome="Prêmios do estabelecimento" />}
      />
      <Route path="/buscar" element={<PaginaAtual nome="Busca" />} />
    </>,
    { rota: '/cliente/fidelidade' },
  )

describe('Tela Fidelidade do cliente', () => {
  it('lista os estabelecimentos com foto, último atendimento, saldo (inclusive 0 pts) e sem total geral', async () => {
    responder()
    renderizar()

    expect(await screen.findByRole('heading', { name: 'Fidelidade', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Estabelecimentos onde você já foi.')).toBeInTheDocument()

    const linkBarbearia1 = await screen.findByRole('link', { name: /Barbearia 1/ })
    expect(linkBarbearia1).toHaveTextContent('Corte · último atendimento em 02/11/2026')
    expect(linkBarbearia1).toHaveTextContent('100 pts')
    expect(linkBarbearia1).toHaveTextContent('Ver prêmios ›')
    expect(linkBarbearia1.querySelector('img')).toHaveAttribute('src', 'data:image/png;base64,AAA')

    const linkBarbearia2 = screen.getByRole('link', { name: /Barbearia 2/ })
    expect(linkBarbearia2).toHaveTextContent('0 pts')
    expect(linkBarbearia2).toHaveTextContent('Ver prêmios ›')
    expect(linkBarbearia2.querySelector('img')).not.toBeInTheDocument()

    // Não existe total geral (100 + 0 + 60 = 160)
    expect(screen.queryByText('160 pts')).not.toBeInTheDocument()
    expect(
      screen.getByText(
        'O saldo é separado por estabelecimento. No programa pausado, o saldo continua visível e o resgate fica indisponível.',
      ),
    ).toBeInTheDocument()
  })

  it('mostra o estabelecimento com programa pausado como não clicável, mantendo o saldo visível', async () => {
    responder({ pontos: [STUDIO_PAUSADO], agendamentos: [] })
    renderizar()

    const cartao = await screen.findByRole('article')
    expect(cartao).toHaveAttribute('aria-disabled', 'true')
    expect(within(cartao).getByRole('heading', { name: 'Studio 3' })).toBeInTheDocument()
    expect(cartao).toHaveTextContent('Programa pausado')
    expect(cartao).toHaveTextContent('60 pts')
    expect(cartao).toHaveTextContent('Resgate indisponível')
    expect(screen.queryByRole('link', { name: /Studio 3/ })).not.toBeInTheDocument()
    expect(screen.queryByText('Ver prêmios ›')).not.toBeInTheDocument()
  })

  it('abre a tela de prêmios ao clicar em um estabelecimento ativo', async () => {
    responder({ pontos: [BARBEARIA_1], agendamentos: [] })
    renderizar()

    await userEvent.click(await screen.findByRole('link', { name: /Barbearia 1/ }))

    expect(
      screen.getByText('Prêmios do estabelecimento em /cliente/fidelidade/est-1'),
    ).toBeInTheDocument()
  })

  it('mostra o estado vazio e o atalho para Buscar estabelecimentos quando não há vínculos', async () => {
    responder({ pontos: [], agendamentos: [] })
    renderizar()

    expect(
      await screen.findByRole('heading', { name: 'Nenhum estabelecimento ainda' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Seus programas de fidelidade aparecem aqui depois do primeiro atendimento em um estabelecimento com fidelidade ativa.',
      ),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: 'Buscar estabelecimentos' }))
    expect(screen.getByText('Busca em /buscar')).toBeInTheDocument()
  })

  it('mostra mensagem de erro de rede e permite tentar novamente', async () => {
    let tentativas = 0
    servidor.use(
      http.get(`${API}/fidelidade/meus-pontos`, () => {
        tentativas += 1
        if (tentativas === 1) return HttpResponse.error()
        return HttpResponse.json([BARBEARIA_1])
      }),
      http.get(`${API}/agendamentos/meus`, () => HttpResponse.json([])),
    )
    renderizar()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar seus pontos. Verifique sua conexão e tente novamente.',
    )

    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByRole('link', { name: /Barbearia 1/ })).toBeInTheDocument()
  })

  it('continua exibindo os pontos mesmo se a consulta de agendamentos falhar', async () => {
    servidor.use(
      http.get(`${API}/fidelidade/meus-pontos`, () => HttpResponse.json([BARBEARIA_1])),
      http.get(`${API}/agendamentos/meus`, () => HttpResponse.error()),
    )
    renderizar()

    const link = await screen.findByRole('link', { name: /Barbearia 1/ })
    expect(link).toHaveTextContent('100 pts')
    expect(link).not.toHaveTextContent('último atendimento')
  })
})
