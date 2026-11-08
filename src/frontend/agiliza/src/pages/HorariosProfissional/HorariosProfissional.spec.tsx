import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { PaginaAtual, renderizarComRotas } from '../../test/renderizar'
import { API, servidor } from '../../test/servidor'
import { HorariosProfissional } from '.'

const SEGUNDA = { id: 'd1', diaSemana: 1, horaInicio: '09:00:00', horaFim: '12:00:00', ativo: true }
const DOMINGO = { id: 'd2', diaSemana: 0, horaInicio: '14:00:00', horaFim: '18:00:00', ativo: true }

function responder(lista: object[] = [DOMINGO, SEGUNDA]) {
  servidor.use(http.get(`${API}/minha-agenda/disponibilidades`, () => HttpResponse.json(lista)))
}

const renderizar = () =>
  renderizarComRotas(
    <>
      <Route path="/horarios" element={<HorariosProfissional />} />
      <Route path="/agenda" element={<PaginaAtual nome="Agenda" />} />
    </>,
    { rota: '/horarios' },
  )

const itensDaLista = () => within(screen.getByRole('list')).getAllByRole('listitem')
const diasDaLista = () => itensDaLista().map((item) => item.querySelector('strong')?.textContent)

describe('Minha disponibilidade', () => {
  it('lista os horários semanais do profissional com o dia e o intervalo', async () => {
    responder()
    renderizar()

    expect(screen.getByRole('heading', { level: 1, name: 'Minha disponibilidade' })).toBeInTheDocument()
    expect(screen.getByText('Carregando horários...')).toBeInTheDocument()
    await screen.findByRole('list')
    expect(itensDaLista().map((item) => item.textContent)).toEqual([
      'Domingo14:00 às 18:00Remover',
      'Segunda-feira09:00 às 12:00Remover',
    ])
  })

  it('avisa quando não há horário cadastrado', async () => {
    responder([])
    renderizar()

    expect(await screen.findByText('Nenhum horário semanal cadastrado.')).toBeInTheDocument()
  })

  it('mostra erro quando a lista não carrega', async () => {
    servidor.use(http.get(`${API}/minha-agenda/disponibilidades`, () => HttpResponse.json({}, { status: 500 })))
    renderizar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar os horários.')
  })

  it('adiciona um horário e mantém a lista em ordem de dia e início', async () => {
    let corpo: unknown
    responder([SEGUNDA])
    servidor.use(
      http.post(`${API}/minha-agenda/disponibilidades`, async ({ request }) => {
        corpo = await request.json()
        return HttpResponse.json({ id: 'd3', ativo: true, ...(corpo as object) }, { status: 201 })
      }),
    )
    renderizar()
    await screen.findByRole('list')

    await userEvent.selectOptions(screen.getByLabelText('Dia da semana'), 'Domingo')
    await userEvent.clear(screen.getByLabelText('Início'))
    await userEvent.type(screen.getByLabelText('Início'), '13:00')
    await userEvent.clear(screen.getByLabelText('Fim'))
    await userEvent.type(screen.getByLabelText('Fim'), '17:30')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar horário' }))

    await screen.findByText('13:00 às 17:30')
    expect(corpo).toEqual({ diaSemana: 0, horaInicio: '13:00', horaFim: '17:30' })
    expect(diasDaLista()).toEqual(['Domingo', 'Segunda-feira'])
  })

  it('não envia horário com fim antes do início', async () => {
    let enviou = false
    responder([])
    servidor.use(
      http.post(`${API}/minha-agenda/disponibilidades`, () => {
        enviou = true
        return HttpResponse.json({}, { status: 201 })
      }),
    )
    renderizar()
    await screen.findByText('Nenhum horário semanal cadastrado.')

    await userEvent.clear(screen.getByLabelText('Fim'))
    await userEvent.type(screen.getByLabelText('Fim'), '07:00')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar horário' }))

    expect(screen.getByRole('alert')).toHaveTextContent('O horário final precisa ser posterior ao horário inicial.')
    expect(enviou).toBe(false)
  })

  it('remove um horário da lista', async () => {
    let removido = ''
    responder()
    servidor.use(
      http.delete(`${API}/minha-agenda/disponibilidades/:id`, ({ params }) => {
        removido = String(params.id)
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderizar()
    await screen.findByRole('list')

    await userEvent.click(within(itensDaLista()[0]).getByRole('button', { name: 'Remover' }))

    await vi.waitFor(() => expect(diasDaLista()).toEqual(['Segunda-feira']))
    expect(removido).toBe('d2')
  })

  it('mostra erro e mantém o horário quando a remoção falha', async () => {
    responder()
    servidor.use(http.delete(`${API}/minha-agenda/disponibilidades/:id`, () => HttpResponse.json({}, { status: 500 })))
    renderizar()
    await screen.findByRole('list')

    await userEvent.click(within(itensDaLista()[0]).getByRole('button', { name: 'Remover' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível remover o horário.')
    expect(diasDaLista()).toEqual(['Domingo', 'Segunda-feira'])
  })

  it('volta para a agenda', async () => {
    responder([])
    renderizar()
    await screen.findByText('Nenhum horário semanal cadastrado.')

    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }))

    expect(screen.getByText('Agenda em /agenda')).toBeInTheDocument()
  })
})
