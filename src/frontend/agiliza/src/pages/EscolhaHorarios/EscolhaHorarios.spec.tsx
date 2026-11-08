import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderizarComRotas } from '../../test/renderizar'
import { API, servidor } from '../../test/servidor'
import { EscolhaHorarios } from '.'

const ROTA = '/cliente/horarios?estabelecimentoId=est-1&profissionalId=prof-1&servicoId=serv-1'

function responder({
  abertura = '09:00:00',
  fechamento = '19:00:00',
  horariosPorDia = { '2030-10-21': ['09:00', '10:30'] } as Record<string, string[]>,
} = {}) {
  servidor.use(
    http.get(`${API}/estabelecimentos/est-1`, () =>
      HttpResponse.json({ id: 'est-1', nome: 'Barbearia', horarioAbertura: abertura, horarioFechamento: fechamento }),
    ),
    http.get(`${API}/profissionais/prof-1/horarios-disponiveis`, ({ request }) => {
      const data = new URL(request.url).searchParams.get('data') ?? ''
      return HttpResponse.json(horariosPorDia[data] ?? [])
    }),
  )
}

const renderizar = (rota = ROTA) =>
  renderizarComRotas(<Route path="/cliente/horarios" element={<EscolhaHorarios />} />, { rota })

async function horariosDaGrade() {
  const grade = await screen.findByLabelText('Horários do dia')
  return within(grade).getAllByRole('button')
}

const rotulo = (botao: HTMLElement) => botao.querySelector('span')?.textContent

describe('Escolha de horários', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2030-10-21T07:00:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('monta a grade da abertura até o último início antes do fechamento', async () => {
    responder()
    renderizar()

    const botoes = await horariosDaGrade()

    expect(botoes).toHaveLength(20)
    expect(rotulo(botoes[0])).toBe('09:00')
    expect(rotulo(botoes[botoes.length - 1])).toBe('18:30')
  })

  it('começa no primeiro horário em hora cheia ou meia hora depois da abertura', async () => {
    responder({ abertura: '08:15:00', fechamento: '10:00:00', horariosPorDia: { '2030-10-21': ['09:00'] } })
    renderizar()

    const botoes = await horariosDaGrade()

    expect(botoes.map(rotulo)).toEqual(['08:30', '09:00', '09:30'])
  })

  it('mostra como indisponível o que não veio na lista e deixa escolher o que veio', async () => {
    responder()
    renderizar()

    const botoes = await horariosDaGrade()
    const nove = botoes.find((botao) => rotulo(botao) === '09:00')!
    const noveEMeia = botoes.find((botao) => rotulo(botao) === '09:30')!

    expect(noveEMeia).toBeDisabled()
    expect(noveEMeia).toHaveTextContent('indisp.')
    expect(nove).toBeEnabled()

    await userEvent.click(nove)
    expect(screen.getByRole('button', { name: 'Confirmar as 09:00' })).toBeEnabled()
  })

  it('mostra uma mensagem no lugar da grade quando o dia não tem horários', async () => {
    responder()
    renderizar()
    await horariosDaGrade()

    const dias = within(screen.getByLabelText('Escolha uma data')).getAllByRole('button')
    await userEvent.click(dias.find((botao) => botao.textContent?.endsWith('22'))!)

    expect(await screen.findByText('Não há horários disponíveis neste dia.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Horários do dia')).not.toBeInTheDocument()
  })

  it('pede a escolha de profissional e serviço quando falta o estabelecimento na URL', async () => {
    renderizar('/cliente/horarios?profissionalId=prof-1&servicoId=serv-1')

    expect(screen.getByText('Escolha um profissional e um serviço para ver os horários.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Horários do dia')).not.toBeInTheDocument()
  })
})
