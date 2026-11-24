import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import type { Premio } from '../../services/premiosService'
import { API, servidor } from '../../test/servidor'
import { ModalPremio } from '.'

const SERVICOS = [
  { id: 's1', nome: 'Corte' },
  { id: 's2', nome: 'Barba' },
]

const PREMIO: Premio = { id: 'p1', desconto: 50, pontosNecessarios: 40, servico: { id: 's2', nome: 'Barba' } }

function renderizar(premio?: Premio) {
  const aoSalvar = vi.fn()
  const aoFechar = vi.fn()
  render(<ModalPremio servicos={SERVICOS} premio={premio} aoSalvar={aoSalvar} aoFechar={aoFechar} />)
  return { aoSalvar, aoFechar, dialogo: screen.getByRole('dialog') }
}

describe('ModalPremio', () => {
  it('mostra os campos, a dica e o botão do cadastro', () => {
    const { dialogo } = renderizar()

    expect(dialogo).toHaveAccessibleName('Novo prêmio')
    expect(within(dialogo).getByRole('combobox', { name: 'Serviço' })).toHaveValue('')
    expect(within(dialogo).getAllByRole('option').map((opcao) => opcao.textContent)).toEqual([
      'Selecione um serviço',
      'Corte',
      'Barba',
    ])
    expect(within(dialogo).getByRole('textbox', { name: 'Desconto (%)' })).toHaveValue('')
    expect(within(dialogo).getByRole('textbox', { name: 'Pontos necessários' })).toHaveValue('')
    expect(within(dialogo).getByText('Pontos descontados do saldo do cliente no resgate.')).toBeInTheDocument()
    expect(within(dialogo).getByRole('button', { name: 'Salvar prêmio' })).toBeInTheDocument()
  })

  it('valida os campos vazios embaixo de cada um sem chamar a API', async () => {
    const { aoSalvar } = renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Salvar prêmio' }))

    expect(screen.getByRole('combobox', { name: 'Serviço' })).toHaveAccessibleDescription('Escolha um serviço.')
    expect(screen.getByRole('textbox', { name: 'Desconto (%)' })).toHaveAccessibleDescription(
      'Informe um desconto de 1 a 100%.',
    )
    expect(screen.getByRole('textbox', { name: 'Pontos necessários' })).toHaveAccessibleDescription(
      'Informe pelo menos 1 ponto.',
    )
    expect(aoSalvar).not.toHaveBeenCalled()
  })

  it.each([
    ['0', '10', 'Desconto (%)', 'Informe um desconto de 1 a 100%.'],
    ['101', '10', 'Desconto (%)', 'Informe um desconto de 1 a 100%.'],
    ['10', '0', 'Pontos necessários', 'Informe pelo menos 1 ponto.'],
  ])('recusa desconto %s e pontos %s', async (desconto, pontos, campo, mensagem) => {
    renderizar()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Serviço' }), 's1')
    await userEvent.type(screen.getByRole('textbox', { name: 'Desconto (%)' }), desconto)
    await userEvent.type(screen.getByRole('textbox', { name: 'Pontos necessários' }), pontos)

    await userEvent.click(screen.getByRole('button', { name: 'Salvar prêmio' }))

    expect(screen.getByRole('textbox', { name: campo })).toHaveAccessibleDescription(mensagem)
  })

  it('aceita só números inteiros nos campos', async () => {
    renderizar()
    await userEvent.type(screen.getByRole('textbox', { name: 'Desconto (%)' }), '12,5a')
    await userEvent.type(screen.getByRole('textbox', { name: 'Pontos necessários' }), '-30.5')

    expect(screen.getByRole('textbox', { name: 'Desconto (%)' })).toHaveValue('125')
    expect(screen.getByRole('textbox', { name: 'Pontos necessários' })).toHaveValue('305')
  })

  it('cria o prêmio com POST', async () => {
    let corpo: unknown
    servidor.use(
      http.post(`${API}/estabelecimentos/meu/premios`, async ({ request }) => {
        corpo = await request.json()
        return HttpResponse.json({ id: 'p9' }, { status: 201 })
      }),
    )
    const { aoSalvar } = renderizar()

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Serviço' }), 's2')
    await userEvent.type(screen.getByRole('textbox', { name: 'Desconto (%)' }), '10')
    await userEvent.type(screen.getByRole('textbox', { name: 'Pontos necessários' }), '25')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar prêmio' }))

    await vi.waitFor(() => expect(aoSalvar).toHaveBeenCalledOnce())
    expect(corpo).toEqual({ servicoId: 's2', desconto: 10, pontosNecessarios: 25 })
  })

  it('edita o prêmio com os dados preenchidos e PATCH', async () => {
    let corpo: unknown
    let id: unknown
    servidor.use(
      http.patch(`${API}/estabelecimentos/meu/premios/:id`, async ({ request, params }) => {
        id = params.id
        corpo = await request.json()
        return HttpResponse.json({})
      }),
    )
    const { aoSalvar, dialogo } = renderizar(PREMIO)

    expect(dialogo).toHaveAccessibleName('Editar prêmio')
    expect(screen.getByRole('combobox', { name: 'Serviço' })).toHaveValue('s2')
    expect(screen.getByRole('textbox', { name: 'Desconto (%)' })).toHaveValue('50')
    const pontos = screen.getByRole('textbox', { name: 'Pontos necessários' })
    expect(pontos).toHaveValue('40')

    await userEvent.clear(pontos)
    await userEvent.type(pontos, '60')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    await vi.waitFor(() => expect(aoSalvar).toHaveBeenCalledOnce())
    expect(id).toBe('p1')
    expect(corpo).toEqual({ servicoId: 's2', desconto: 50, pontosNecessarios: 60 })
  })

  it('mostra o 409 embaixo do desconto sem fechar o modal', async () => {
    servidor.use(
      http.patch(`${API}/estabelecimentos/meu/premios/:id`, () =>
        HttpResponse.json({ message: 'repetido' }, { status: 409 }),
      ),
    )
    const { aoSalvar, aoFechar } = renderizar(PREMIO)

    await userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(await screen.findByText('Já existe um prêmio com este desconto para este serviço.')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Desconto (%)' })).toHaveAccessibleDescription(
      'Já existe um prêmio com este desconto para este serviço.',
    )
    expect(screen.getByRole('textbox', { name: 'Desconto (%)' })).toHaveValue('50')
    expect(aoSalvar).not.toHaveBeenCalled()
    expect(aoFechar).not.toHaveBeenCalled()
  })

  it('mostra um alerta quando a API falha por outro motivo', async () => {
    servidor.use(http.post(`${API}/estabelecimentos/meu/premios`, () => HttpResponse.json({}, { status: 500 })))
    const { aoSalvar } = renderizar()

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Serviço' }), 's1')
    await userEvent.type(screen.getByRole('textbox', { name: 'Desconto (%)' }), '10')
    await userEvent.type(screen.getByRole('textbox', { name: 'Pontos necessários' }), '25')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar prêmio' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar o prêmio.')
    expect(screen.getByRole('button', { name: 'Salvar prêmio' })).toBeEnabled()
    expect(aoSalvar).not.toHaveBeenCalled()
  })

  it('fecha pelo Cancelar', async () => {
    const { aoFechar } = renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(aoFechar).toHaveBeenCalledOnce()
  })
})
