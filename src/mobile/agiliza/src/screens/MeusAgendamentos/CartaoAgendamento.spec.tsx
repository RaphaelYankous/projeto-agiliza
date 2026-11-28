import { fireEvent, render, screen } from '@testing-library/react-native'
import {
  STATUS_AGENDAMENTO,
  type AgendamentoDoCliente,
  type StatusAgendamento,
} from '@/services/agendamentosService'
import { CartaoAgendamento } from './CartaoAgendamento'

const AGORA = new Date(2026, 8, 3, 9, 0)

function criarAgendamento(status: StatusAgendamento = STATUS_AGENDAMENTO.PENDENTE): AgendamentoDoCliente {
  return {
    id: 'ag-1',
    status,
    dataHoraInicio: new Date(2026, 8, 3, 10, 30).toISOString(),
    dataHoraFim: new Date(2026, 8, 3, 11, 30).toISOString(),
    clienteId: 'cli-1',
    servico: { id: 'srv-1', nome: 'Combo Corte + Barba' },
    profissional: { id: 'prof-1', nome: 'Carla', sobrenome: 'Mendes' },
    estabelecimento: { id: 'est-1', nome: 'Barbearia Silva', fotoAtualizadaEm: null },
  }
}

describe('CartaoAgendamento', () => {
  it('exibe estabelecimento, data/horário, serviço, profissional e botão Cancelar quando cancelável', async () => {
    const aoCancelar = jest.fn()
    const agendamento = criarAgendamento(STATUS_AGENDAMENTO.PENDENTE)

    await render(
      <CartaoAgendamento
        agendamento={agendamento}
        cancelavel
        aoCancelar={aoCancelar}
        agora={AGORA}
      />,
    )

    expect(screen.getByText('Barbearia Silva')).toBeOnTheScreen()
    expect(screen.getByText('Pendente')).toBeOnTheScreen()
    expect(screen.getByText('Hoje, 10:30')).toBeOnTheScreen()
    expect(screen.getByTestId('icone-relogio', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.getByText('Combo Corte + Barba')).toBeOnTheScreen()
    expect(screen.getByText('Profissional: Carla Mendes')).toBeOnTheScreen()

    const botaoCancelar = screen.getByRole('button', {
      name: 'Cancelar agendamento de Combo Corte + Barba em Barbearia Silva',
    })
    expect(screen.getByText('Cancelar')).toBeOnTheScreen()
    await fireEvent.press(botaoCancelar)
    expect(aoCancelar).toHaveBeenCalledWith(agendamento)
  })

  it.each([
    [STATUS_AGENDAMENTO.PENDENTE, 'Pendente'],
    [STATUS_AGENDAMENTO.CONCLUIDO, 'Concluído'],
    [STATUS_AGENDAMENTO.CANCELADO, 'Cancelado'],
    [STATUS_AGENDAMENTO.NAO_COMPARECEU, 'Não compareceu'],
  ])('exibe o rótulo certo para o status %i', async (status, rotulo) => {
    await render(
      <CartaoAgendamento
        agendamento={criarAgendamento(status)}
        cancelavel={false}
        aoCancelar={jest.fn()}
        agora={AGORA}
      />,
    )

    expect(screen.getByText(rotulo)).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: /Cancelar agendamento/ })).not.toBeOnTheScreen()
  })

  it('mostra o botão Avaliar para atendimento concluído ainda não avaliado', async () => {
    const aoAvaliar = jest.fn()
    const agendamento = criarAgendamento(STATUS_AGENDAMENTO.CONCLUIDO)

    await render(
      <CartaoAgendamento
        agendamento={agendamento}
        cancelavel={false}
        aoCancelar={jest.fn()}
        avaliavel
        aoAvaliar={aoAvaliar}
        agora={AGORA}
      />,
    )

    const botao = screen.getByRole('button', {
      name: 'Avaliar atendimento de Combo Corte + Barba com Carla Mendes em Barbearia Silva',
    })
    await fireEvent.press(botao)
    expect(aoAvaliar).toHaveBeenCalledWith(agendamento)
  })

  it('mostra o selo Avaliado com a nota e permite abrir a avaliação', async () => {
    const aoAvaliar = jest.fn()
    const agendamento = criarAgendamento(STATUS_AGENDAMENTO.CONCLUIDO)

    await render(
      <CartaoAgendamento
        agendamento={agendamento}
        cancelavel={false}
        aoCancelar={jest.fn()}
        notaAvaliacao={5}
        avaliavel
        aoAvaliar={aoAvaliar}
        agora={AGORA}
      />,
    )

    expect(screen.getByText('Avaliado 5')).toBeOnTheScreen()
    expect(screen.getByTestId('icone-estrela', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: /^Avaliar atendimento/ })).not.toBeOnTheScreen()

    const selo = screen.getByRole('button', {
      name: 'Ver avaliação de Combo Corte + Barba com Carla Mendes em Barbearia Silva: nota 5 de 5',
    })
    await fireEvent.press(selo)
    expect(aoAvaliar).toHaveBeenCalledWith(agendamento)
  })
})
