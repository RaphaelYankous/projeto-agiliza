import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { describe, expect, it } from 'vitest'
import type {
  ComprovanteResgate,
  PontosNoEstabelecimento,
  Premio,
} from '../../services/fidelidadeService'
import { PaginaAtual, renderizarComRotas } from '../../test/renderizar'
import { API, servidor } from '../../test/servidor'
import { PremiosEstabelecimento } from '.'

const BARBEARIA: PontosNoEstabelecimento = {
  id: 'est-1',
  nome: 'Barbearia 1',
  foto: null,
  fidelidade: true,
  pontos: 100,
}

const PREMIOS: Premio[] = [
  { id: 'p1', desconto: 10, pontosNecessarios: 25, servico: { id: 's1', nome: 'Corte' } },
  { id: 'p2', desconto: 50, pontosNecessarios: 40, servico: { id: 's2', nome: 'Barba' } },
  { id: 'p3', desconto: 100, pontosNecessarios: 120, servico: { id: 's1', nome: 'Corte' } },
  { id: 'p4', desconto: 100, pontosNecessarios: 160, servico: { id: 's2', nome: 'Barba' } },
]

function responder({
  pontos = [BARBEARIA],
  premios = PREMIOS as Premio[] | null,
}: {
  pontos?: PontosNoEstabelecimento[]
  premios?: Premio[] | null
} = {}) {
  servidor.use(
    http.get(`${API}/fidelidade/meus-pontos`, () => HttpResponse.json(pontos)),
    http.get(`${API}/estabelecimentos/est-1/premios`, () =>
      premios === null
        ? HttpResponse.json(
            { message: 'Este estabelecimento não participa do programa de fidelidade.' },
            { status: 404 },
          )
        : HttpResponse.json(premios),
    ),
  )
}

const renderizar = (rota = '/cliente/fidelidade/est-1') =>
  renderizarComRotas(
    <>
      <Route path="/cliente/fidelidade" element={<PaginaAtual nome="Fidelidade" />} />
      <Route path="/cliente/fidelidade/:estabelecimentoId" element={<PremiosEstabelecimento />} />
    </>,
    { rota },
  )

describe('Tela de prêmios do estabelecimento', () => {
  it('mostra o saldo, os prêmios com Resgatar e Faltam X pts desabilitado', async () => {
    responder()
    renderizar()

    expect(await screen.findByRole('heading', { name: 'Barbearia 1', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Seu saldo')).toBeInTheDocument()
    expect(screen.getByText('100 pts')).toBeInTheDocument()
    expect(screen.getByText('Pontos disponíveis para resgate')).toBeInTheDocument()

    const cartoes = screen.getAllByRole('article')
    expect(cartoes).toHaveLength(4)

    expect(within(cartoes[0]).getByRole('heading', { name: 'Corte' })).toBeInTheDocument()
    expect(cartoes[0]).toHaveTextContent('10% de desconto')
    expect(cartoes[0]).toHaveTextContent('25 pts')
    expect(within(cartoes[0]).getByRole('button', { name: /Resgatar/ })).toBeEnabled()

    expect(within(cartoes[1]).getByRole('heading', { name: 'Barba' })).toBeInTheDocument()
    expect(cartoes[1]).toHaveTextContent('50% de desconto')
    expect(cartoes[1]).toHaveTextContent('40 pts')
    expect(within(cartoes[1]).getByRole('button', { name: /Resgatar/ })).toBeEnabled()

    expect(within(cartoes[2]).getByRole('button', { name: 'Faltam 20 pts' })).toBeDisabled()
    expect(within(cartoes[3]).getByRole('button', { name: 'Faltam 60 pts' })).toBeDisabled()

    await userEvent.click(screen.getByRole('link', { name: 'Fidelidade' }))
    expect(screen.getByText('Fidelidade em /cliente/fidelidade')).toBeInTheDocument()
  })

  it('oculta os prêmios e avisa que o saldo fica guardado quando o programa está pausado', async () => {
    responder({
      pontos: [{ ...BARBEARIA, fidelidade: false, pontos: 60 }],
      premios: null,
    })
    renderizar()

    expect(await screen.findByRole('heading', { name: 'Barbearia 1', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('60 pts')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Programa pausado.')
    expect(screen.getByRole('status')).toHaveTextContent('Seu saldo de 60 pts fica guardado')
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Resgatar/ })).not.toBeInTheDocument()
  })

  it('mostra o estado vazio quando o estabelecimento ativo não tem prêmios cadastrados', async () => {
    responder({ premios: [] })
    renderizar()

    expect(await screen.findByRole('heading', { name: 'Nenhum prêmio disponível' })).toBeInTheDocument()
  })

  it('abre o modal de confirmação, resgata o prêmio, exibe o comprovante sem código e atualiza a lista ao voltar', async () => {
    const comprovante: ComprovanteResgate = {
      estabelecimento: { id: 'est-1', nome: 'Barbearia 1' },
      servico: { id: 's2', nome: 'Barba' },
      desconto: 50,
      pontosGastos: 40,
      dataHora: new Date(2026, 10, 16, 14, 30).toISOString(),
      saldoRestante: 60,
    }
    responder()
    servidor.use(
      http.post(`${API}/fidelidade/premios/p2/resgatar`, () =>
        HttpResponse.json(comprovante, { status: 201 }),
      ),
    )
    renderizar()

    await screen.findByRole('heading', { name: 'Barbearia 1' })

    // Abre e cancela primeiro
    await userEvent.click(screen.getByRole('button', { name: 'Resgatar Barba · 50% de desconto' }))
    const dialogo = screen.getByRole('dialog', { name: 'Confirmar resgate' })
    expect(dialogo).toHaveTextContent('Barba · 50% de desconto')
    expect(dialogo).toHaveTextContent('Barbearia 1')
    expect(dialogo).toHaveTextContent('Custo do prêmio')
    expect(dialogo).toHaveTextContent('40 pts')
    expect(dialogo).toHaveTextContent('Saldo atual')
    expect(dialogo).toHaveTextContent('100 pts')
    expect(dialogo).toHaveTextContent('Saldo após o resgate')
    expect(dialogo).toHaveTextContent('60 pts')
    expect(dialogo).toHaveTextContent(
      'Ao confirmar, enviaremos o comprovante e os dados do prêmio para o seu e-mail.',
    )

    await userEvent.click(within(dialogo).getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    // Reabre e confirma
    await userEvent.click(screen.getByRole('button', { name: 'Resgatar Barba · 50% de desconto' }))
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmar resgate' }),
    )

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Prêmio resgatado com sucesso! Enviamos o comprovante para o seu e-mail.',
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    const secaoComprovante = screen.getByRole('region', { name: 'Comprovante do resgate' })
    expect(secaoComprovante).toHaveTextContent('Apresente este comprovante no balcão')
    expect(secaoComprovante).toHaveTextContent('Barba · 50% de desconto')
    expect(secaoComprovante).toHaveTextContent('Barbearia 1')
    expect(secaoComprovante).toHaveTextContent('40 pts')
    expect(secaoComprovante).toHaveTextContent('16/11/2026 às 14:30')
    expect(secaoComprovante).toHaveTextContent('60 pts')
    expect(secaoComprovante).not.toHaveTextContent('Código')
    expect(secaoComprovante).not.toHaveTextContent('FID-001')

    // Volta aos prêmios com o saldo atualizado (60 pts)
    await userEvent.click(screen.getByRole('button', { name: 'Voltar aos prêmios' }))
    expect(screen.queryByRole('region', { name: 'Comprovante do resgate' })).not.toBeInTheDocument()
    expect(screen.getByText('60 pts')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Faltam 60 pts' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Faltam 100 pts' })).toBeDisabled()
  })

  it('fecha o modal, mostra a mensagem da API e recarrega a tela quando recebe 409', async () => {
    let saldoAtual = 100
    servidor.use(
      http.get(`${API}/fidelidade/meus-pontos`, () =>
        HttpResponse.json([{ ...BARBEARIA, pontos: saldoAtual }]),
      ),
      http.get(`${API}/estabelecimentos/est-1/premios`, () => HttpResponse.json(PREMIOS)),
      http.post(`${API}/fidelidade/premios/p2/resgatar`, () => {
        saldoAtual = 20
        return HttpResponse.json(
          { message: 'Saldo de pontos insuficiente para resgatar este prêmio.' },
          { status: 409 },
        )
      }),
    )
    renderizar()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Resgatar Barba · 50% de desconto' }),
    )
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmar resgate' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Saldo de pontos insuficiente para resgatar este prêmio.',
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByText('20 pts')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Faltam 20 pts' })).toBeDisabled()
  })

  it('mostra mensagem de erro de rede no resgate sem descontar o saldo na tela', async () => {
    responder()
    servidor.use(
      http.post(`${API}/fidelidade/premios/p2/resgatar`, () => HttpResponse.error()),
    )
    renderizar()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Resgatar Barba · 50% de desconto' }),
    )
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmar resgate' }),
    )

    const dialogo = screen.getByRole('dialog', { name: 'Confirmar resgate' })
    expect(await within(dialogo).findByRole('alert')).toHaveTextContent(
      'Não foi possível resgatar o prêmio. Verifique sua conexão e tente novamente.',
    )
    expect(screen.getAllByText('100 pts').length).toBeGreaterThanOrEqual(1)
  })

  it('mostra alerta de erro de rede ao carregar e permite tentar novamente', async () => {
    let tentativas = 0
    servidor.use(
      http.get(`${API}/fidelidade/meus-pontos`, () => {
        tentativas += 1
        if (tentativas === 1) return HttpResponse.error()
        return HttpResponse.json([BARBEARIA])
      }),
      http.get(`${API}/estabelecimentos/est-1/premios`, () => HttpResponse.json(PREMIOS)),
    )
    renderizar()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar os prêmios. Verifique sua conexão e tente novamente.',
    )

    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByRole('heading', { name: 'Barbearia 1' })).toBeInTheDocument()
  })
})
