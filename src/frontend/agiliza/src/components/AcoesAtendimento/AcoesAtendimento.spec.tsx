import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { STATUS_AGENDAMENTO, type StatusAgendamento } from '../../services/agendamentosService'
import { API, servidor } from '../../test/servidor'
import {
  BotoesAcaoAtendimento,
  ModalConfirmacaoAtendimento,
  type DadosAtendimentoAcao,
} from './AcoesAtendimento'

const DIA = '2026-11-09'

function atendimento(status: StatusAgendamento = STATUS_AGENDAMENTO.PENDENTE): DadosAtendimentoAcao {
  return {
    id: 'agend-1',
    cliente: 'Ana Silva',
    servico: 'Corte degradê',
    horaInicio: '2026-11-09T09:30:00',
    horaFim: '2026-11-09T10:30:00',
    status,
  }
}

describe('BotoesAcaoAtendimento', () => {
  it('mostra apenas "Cancelar agendamento" antes do início de um atendimento pendente', async () => {
    const aoEscolherAcao = vi.fn()
    render(
      <BotoesAcaoAtendimento
        agendamento={atendimento(STATUS_AGENDAMENTO.PENDENTE)}
        agora={new Date(2026, 10, 9, 9, 0)}
        aoEscolherAcao={aoEscolherAcao}
      />,
    )

    const botaoCancelar = screen.getByRole('button', { name: 'Cancelar agendamento' })
    expect(botaoCancelar).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Não compareceu' })).not.toBeInTheDocument()

    await userEvent.click(botaoCancelar)
    expect(aoEscolherAcao).toHaveBeenCalledWith('cancelar', atendimento(STATUS_AGENDAMENTO.PENDENTE))
  })

  it.each([STATUS_AGENDAMENTO.PENDENTE, STATUS_AGENDAMENTO.CONCLUIDO])(
    'mostra apenas "Não compareceu" do início até 23:59 do mesmo dia para status %i',
    async (status) => {
      const aoEscolherAcao = vi.fn()
      const { rerender } = render(
        <BotoesAcaoAtendimento
          agendamento={atendimento(status)}
          agora={new Date(2026, 10, 9, 9, 30)}
          aoEscolherAcao={aoEscolherAcao}
        />,
      )

      expect(screen.queryByRole('button', { name: 'Cancelar agendamento' })).not.toBeInTheDocument()
      const botaoFalta = screen.getByRole('button', { name: 'Não compareceu' })
      expect(botaoFalta).toBeInTheDocument()

      await userEvent.click(botaoFalta)
      expect(aoEscolherAcao).toHaveBeenCalledWith('naoCompareceu', atendimento(status))

      rerender(
        <BotoesAcaoAtendimento
          agendamento={atendimento(status)}
          agora={new Date(2026, 10, 9, 23, 59)}
          aoEscolherAcao={aoEscolherAcao}
        />,
      )
      expect(screen.getByRole('button', { name: 'Não compareceu' })).toBeInTheDocument()
    },
  )

  it('não mostra nenhum botão após 23:59 do dia do atendimento', () => {
    const { container } = render(
      <BotoesAcaoAtendimento
        agendamento={atendimento(STATUS_AGENDAMENTO.CONCLUIDO)}
        agora={new Date(2026, 10, 10, 0, 0)}
        aoEscolherAcao={vi.fn()}
      />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('não mostra nenhum botão quando já está marcado como não compareceu', () => {
    const { container } = render(
      <BotoesAcaoAtendimento
        agendamento={atendimento(STATUS_AGENDAMENTO.NAO_COMPARECEU)}
        agora={new Date(2026, 10, 9, 10, 0)}
        aoEscolherAcao={vi.fn()}
      />,
    )

    expect(container).toBeEmptyDOMElement()
  })
})

describe('ModalConfirmacaoAtendimento', () => {
  it('mostra cliente, serviço, data e horário na confirmação de cancelamento e chama DELETE', async () => {
    let idCancelado: string | undefined
    servidor.use(
      http.delete(`${API}/agendamentos/:id`, ({ params }) => {
        idCancelado = params.id as string
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const aoConcluir = vi.fn()

    render(
      <ModalConfirmacaoAtendimento
        acao="cancelar"
        agendamento={atendimento()}
        data={DIA}
        temFidelidade={true}
        aoFechar={vi.fn()}
        aoConcluir={aoConcluir}
      />,
    )

    const dialogo = screen.getByRole('dialog', { name: 'Cancelar agendamento' })
    expect(dialogo).toHaveTextContent('Ana Silva')
    expect(dialogo).toHaveTextContent('Corte degradê')
    expect(dialogo).toHaveTextContent('09/11/2026')
    expect(dialogo).toHaveTextContent('09:30–10:30')

    await userEvent.click(within(dialogo).getByRole('button', { name: 'Confirmar cancelamento' }))

    await vi.waitFor(() => expect(aoConcluir).toHaveBeenCalledOnce())
    expect(idCancelado).toBe('agend-1')
  })

  it('avisa sobre pontos e avaliação em "Não compareceu" quando tem fidelidade, e omite pontos sem fidelidade', () => {
    const { rerender } = render(
      <ModalConfirmacaoAtendimento
        acao="naoCompareceu"
        agendamento={atendimento(STATUS_AGENDAMENTO.CONCLUIDO)}
        data={DIA}
        temFidelidade={true}
        aoFechar={vi.fn()}
        aoConcluir={vi.fn()}
      />,
    )

    const dialogo = screen.getByRole('dialog', { name: 'Marcar como não compareceu' })
    expect(dialogo).toHaveTextContent('Ana Silva')
    expect(dialogo).toHaveTextContent('Corte degradê')
    expect(dialogo).toHaveTextContent('09/11/2026')
    expect(dialogo).toHaveTextContent('09:30–10:30')
    expect(dialogo).toHaveTextContent('não vai receber os pontos')
    expect(dialogo).toHaveTextContent('avaliação do cliente para este atendimento, se houver, será apagada')

    rerender(
      <ModalConfirmacaoAtendimento
        acao="naoCompareceu"
        agendamento={atendimento(STATUS_AGENDAMENTO.CONCLUIDO)}
        data={DIA}
        temFidelidade={false}
        aoFechar={vi.fn()}
        aoConcluir={vi.fn()}
      />,
    )

    expect(dialogo).not.toHaveTextContent('pontos')
    expect(dialogo).toHaveTextContent('avaliação do cliente para este atendimento, se houver, será apagada')
  })

  it('chama POST /:id/nao-compareceu e dispara aoConcluir ao confirmar falta', async () => {
    let idMarcado: string | undefined
    servidor.use(
      http.post(`${API}/agendamentos/:id/nao-compareceu`, ({ params }) => {
        idMarcado = params.id as string
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const aoConcluir = vi.fn()

    render(
      <ModalConfirmacaoAtendimento
        acao="naoCompareceu"
        agendamento={atendimento(STATUS_AGENDAMENTO.CONCLUIDO)}
        data={DIA}
        temFidelidade={true}
        aoFechar={vi.fn()}
        aoConcluir={aoConcluir}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar não compareceu' }))

    await vi.waitFor(() => expect(aoConcluir).toHaveBeenCalledOnce())
    expect(idMarcado).toBe('agend-1')
  })

  it.each([
    ['403', () => HttpResponse.json({ message: 'Você não tem permissão para alterar este agendamento.' }, { status: 403 }), 'Você não tem permissão para alterar este agendamento.'],
    ['409', () => HttpResponse.json({ message: 'Não é possível cancelar um atendimento que já começou.' }, { status: 409 }), 'Não é possível cancelar um atendimento que já começou.'],
    ['falta de conexão', () => HttpResponse.error(), 'Verifique sua conexão e tente novamente.'],
  ])('exibe erro da API (%s) sem fechar o modal nem concluir', async (_cenario, handler, mensagemEsperada) => {
    servidor.use(http.delete(`${API}/agendamentos/:id`, handler))
    const aoConcluir = vi.fn()
    const aoFechar = vi.fn()

    render(
      <ModalConfirmacaoAtendimento
        acao="cancelar"
        agendamento={atendimento()}
        data={DIA}
        temFidelidade={false}
        aoFechar={aoFechar}
        aoConcluir={aoConcluir}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(mensagemEsperada)
    expect(aoConcluir).not.toHaveBeenCalled()
    expect(aoFechar).not.toHaveBeenCalled()
  })
})
