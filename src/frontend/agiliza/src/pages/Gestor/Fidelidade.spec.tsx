import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { Premio } from '../../services/premiosService'
import { PaginaAtual, renderizarComRotas } from '../../test/renderizar'
import { API, meuEstabelecimento, servidor } from '../../test/servidor'
import { Fidelidade } from './Fidelidade'

const CORTE = { id: 's1', nome: 'Corte', preco: 4500, descricao: '', duracao: 30, pontoFidelidade: 1, quantidadePremios: 1 }
const BARBA = { id: 's2', nome: 'Barba', preco: 3000, descricao: '', duracao: 20, pontoFidelidade: 1, quantidadePremios: 1 }

const PREMIO_CORTE: Premio = { id: 'p1', desconto: 10, pontosNecessarios: 25, servico: { id: 's1', nome: 'Corte' } }
const PREMIO_BARBA: Premio = { id: 'p2', desconto: 50, pontosNecessarios: 40, servico: { id: 's2', nome: 'Barba' } }

function responder({
  estabelecimento = { id: 'est-1', nome: 'Barbearia', fidelidade: true } as object | null,
  servicos = [CORTE, BARBA] as object[],
  premios = [PREMIO_CORTE, PREMIO_BARBA],
} = {}) {
  servidor.use(
    meuEstabelecimento(estabelecimento),
    http.get(`${API}/estabelecimentos/est-1/servicos`, () => HttpResponse.json(servicos)),
    http.get(`${API}/estabelecimentos/meu/premios`, () => HttpResponse.json(premios)),
  )
}

const renderizar = () =>
  renderizarComRotas(
    <>
      <Route path="/gestor/fidelidade" element={<Fidelidade />} />
      <Route path="/gestor/editar-estabelecimento" element={<PaginaAtual nome="Edição do estabelecimento" />} />
      <Route path="/gestor/servicos" element={<PaginaAtual nome="Serviços" />} />
    </>,
    { rota: '/gestor/fidelidade' },
  )

describe('Tela Fidelidade do gestor', () => {
  it('mostra o programa ativo e os prêmios na ordem da API', async () => {
    responder()
    renderizar()

    const cartoes = await screen.findAllByRole('article')
    expect(screen.getByRole('heading', { name: 'Fidelidade', level: 1 })).toBeInTheDocument()
    expect(
      screen.getByText('Gerencie os prêmios que os clientes resgatam com os pontos do estabelecimento.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Programa ativo')).toBeInTheDocument()
    expect(screen.getByText('2 prêmios cadastrados')).toBeInTheDocument()
    expect(screen.queryByText('Fidelidade desligada.')).not.toBeInTheDocument()

    expect(cartoes).toHaveLength(2)
    expect(within(cartoes[0]).getByRole('heading', { name: 'Corte' })).toBeInTheDocument()
    expect(cartoes[0]).toHaveTextContent('10% de desconto')
    expect(cartoes[0]).toHaveTextContent('25 pts para resgate')
    expect(within(cartoes[1]).getByRole('heading', { name: 'Barba' })).toBeInTheDocument()
    expect(within(cartoes[1]).getByRole('button', { name: 'Editar Barba · 50% de desconto' })).toBeInTheDocument()
    expect(within(cartoes[1]).getByRole('button', { name: 'Excluir Barba · 50% de desconto' })).toBeInTheDocument()
    expect(screen.queryByText('Pausado para clientes')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Novo prêmio' })).toBeEnabled()
  })

  it('mostra o estado vazio com Novo prêmio disponível', async () => {
    responder({ premios: [] })
    renderizar()

    expect(await screen.findByRole('heading', { name: 'Nenhum prêmio cadastrado' })).toBeInTheDocument()
    expect(screen.getByText('Nenhum prêmio')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Novo prêmio' })).toBeEnabled()
    expect(screen.queryByRole('link', { name: 'Ir para Serviços' })).not.toBeInTheDocument()
  })

  it('avisa que a fidelidade está desligada e marca os prêmios como pausados', async () => {
    responder({ estabelecimento: { id: 'est-1', nome: 'Barbearia', fidelidade: false } })
    renderizar()

    await screen.findAllByRole('article')
    expect(screen.getByText('Programa desligado')).toBeInTheDocument()
    expect(screen.getByText('Fidelidade desligada.').parentElement).toHaveTextContent(
      'Ative o programa nos dados do estabelecimento para disponibilizar os prêmios aos clientes.',
    )
    expect(screen.getAllByText('Pausado para clientes')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Novo prêmio' })).toBeEnabled()

    await userEvent.click(screen.getByRole('button', { name: 'Editar Corte · 10% de desconto' }))
    expect(screen.getByRole('dialog', { name: 'Editar prêmio' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    await userEvent.click(screen.getByRole('link', { name: 'Editar dados do estabelecimento' }))
    expect(screen.getByText('Edição do estabelecimento em /gestor/editar-estabelecimento')).toBeInTheDocument()
  })

  it('desabilita Novo prêmio e leva aos Serviços quando não há serviços', async () => {
    responder({ servicos: [], premios: [] })
    renderizar()

    expect(await screen.findByText('Nenhum serviço cadastrado.')).toBeInTheDocument()
    expect(screen.getByText('Nenhum serviço cadastrado.').parentElement).toHaveTextContent(
      'Cadastre um serviço antes de criar um prêmio.',
    )
    expect(
      await screen.findByText('O prêmio é sempre vinculado a um serviço do estabelecimento.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Novo prêmio' })).toBeDisabled()

    await userEvent.click(screen.getByRole('link', { name: 'Ir para Serviços' }))
    expect(screen.getByText('Serviços em /gestor/servicos')).toBeInTheDocument()
  })

  it('mostra o aviso para o gestor sem estabelecimento', async () => {
    responder({ estabelecimento: null })
    renderizar()

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Cadastre um estabelecimento antes de criar prêmios de fidelidade.',
    )
    expect(screen.queryByRole('button', { name: 'Novo prêmio' })).not.toBeInTheDocument()
  })

  it('mostra um alerta quando os prêmios não carregam', async () => {
    responder()
    servidor.use(http.get(`${API}/estabelecimentos/meu/premios`, () => HttpResponse.json({}, { status: 500 })))
    renderizar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar os prêmios.')
  })

  it('cria um prêmio, atualiza a lista e mostra a mensagem de sucesso', async () => {
    const novo: Premio = { id: 'p3', desconto: 100, pontosNecessarios: 120, servico: { id: 's1', nome: 'Corte' } }
    let premios = [PREMIO_CORTE, PREMIO_BARBA]
    responder()
    servidor.use(
      http.get(`${API}/estabelecimentos/meu/premios`, () => HttpResponse.json(premios)),
      http.post(`${API}/estabelecimentos/meu/premios`, () => {
        premios = [...premios, novo]
        return HttpResponse.json(novo, { status: 201 })
      }),
    )
    renderizar()
    await screen.findAllByRole('article')

    await userEvent.click(screen.getByRole('button', { name: 'Novo prêmio' }))
    const dialogo = screen.getByRole('dialog', { name: 'Novo prêmio' })
    await userEvent.selectOptions(within(dialogo).getByRole('combobox', { name: 'Serviço' }), 's1')
    await userEvent.type(within(dialogo).getByRole('textbox', { name: 'Desconto (%)' }), '100')
    await userEvent.type(within(dialogo).getByRole('textbox', { name: 'Pontos necessários' }), '120')
    await userEvent.click(within(dialogo).getByRole('button', { name: 'Salvar prêmio' }))

    expect(await screen.findByText('Prêmio criado com sucesso.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByText('3 prêmios cadastrados')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)
  })

  it('edita um prêmio e mostra a mensagem de sucesso', async () => {
    responder()
    servidor.use(http.patch(`${API}/estabelecimentos/meu/premios/p2`, () => HttpResponse.json({})))
    renderizar()
    await screen.findAllByRole('article')

    await userEvent.click(screen.getByRole('button', { name: 'Editar Barba · 50% de desconto' }))
    await userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(await screen.findByText('Prêmio atualizado com sucesso.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('exclui um prêmio depois da confirmação', async () => {
    let premios = [PREMIO_CORTE, PREMIO_BARBA]
    let excluido: unknown
    responder()
    servidor.use(
      http.get(`${API}/estabelecimentos/meu/premios`, () => HttpResponse.json(premios)),
      http.delete(`${API}/estabelecimentos/meu/premios/:id`, ({ params }) => {
        excluido = params.id
        premios = premios.filter((premio) => premio.id !== params.id)
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderizar()
    await screen.findAllByRole('article')

    await userEvent.click(screen.getByRole('button', { name: 'Excluir Barba · 50% de desconto' }))
    const dialogo = screen.getByRole('dialog', { name: 'Excluir prêmio?' })
    expect(dialogo).toHaveTextContent('O prêmio Barba · 50% de desconto deixará de aparecer para novos resgates.')
    expect(dialogo).toHaveTextContent('40 pts para resgate')
    expect(dialogo).toHaveTextContent('Resgates já feitos não são afetados: o comprovante continua valendo.')
    await userEvent.click(within(dialogo).getByRole('button', { name: 'Excluir' }))

    expect(await screen.findByText('Prêmio Barba · 50% de desconto excluído com sucesso.')).toBeInTheDocument()
    expect(excluido).toBe('p2')
    expect(await screen.findByText('1 prêmio cadastrado')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(1)
  })

  it('não exclui quando o gestor cancela', async () => {
    responder()
    renderizar()
    await screen.findAllByRole('article')

    await userEvent.click(screen.getByRole('button', { name: 'Excluir Corte · 10% de desconto' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(2)
  })

  it('mantém a confirmação aberta quando a exclusão falha', async () => {
    responder()
    servidor.use(
      http.delete(`${API}/estabelecimentos/meu/premios/:id`, () => HttpResponse.json({}, { status: 500 })),
    )
    renderizar()
    await screen.findAllByRole('article')

    await userEvent.click(screen.getByRole('button', { name: 'Excluir Corte · 10% de desconto' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Excluir' }))

    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent(
      'Não foi possível excluir o prêmio.',
    )
  })
})
