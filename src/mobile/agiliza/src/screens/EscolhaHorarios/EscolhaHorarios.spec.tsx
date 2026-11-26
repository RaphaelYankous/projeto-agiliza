import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library'
import {
  buscarFuncionamentoEstabelecimento,
  criarAgendamento,
  listarHorariosDisponiveis,
} from '@/services/agendamentosService'
import { EscolhaHorarios } from './EscolhaHorarios'

jest.mock('@/services/agendamentosService', () => ({
  buscarFuncionamentoEstabelecimento: jest.fn(),
  criarAgendamento: jest.fn(),
  listarHorariosDisponiveis: jest.fn(),
}))

const funcionamentoMock = jest.mocked(buscarFuncionamentoEstabelecimento)
const horariosMock = jest.mocked(listarHorariosDisponiveis)
const criarMock = jest.mocked(criarAgendamento)

async function abrir() {
  return renderRouter(
    { 'cliente/horarios': EscolhaHorarios },
    {
      initialUrl: '/cliente/horarios?estabelecimentoId=est-1&profissionalId=prof-1&servicoId=serv-1&servicoNome=Corte%20cl%C3%A1ssico&profissionalNome=Roberto%20Silva&duracao=30',
    },
  )
}

describe('EscolhaHorarios', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    funcionamentoMock.mockResolvedValue({
      nome: 'Barbearia Central',
      horarioAbertura: '09:00:00',
      horarioFechamento: '11:00:00',
    })
    horariosMock.mockResolvedValue(['09:00', '10:00'])
    criarMock.mockResolvedValue(undefined)
  })

  it('mostra resumo, calendário, slots livres e indisponíveis', async () => {
    await abrir()

    expect(await screen.findByText('Corte clássico · 30 min')).toBeOnTheScreen()
    expect(screen.getByText('Profissional: Roberto Silva')).toBeOnTheScreen()
    expect(screen.getByText('Horários livres')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Horário 09:00' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Indisponível às 09:30' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Horário 10:00' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Selecione um horário' })).toBeDisabled()
  })

  it('mantém os horários e a seleção ao tocar novamente no dia selecionado', async () => {
    await abrir()
    await screen.findByRole('button', { name: 'Horário 09:00' })
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Horário 09:00' })))
    const consultasAntes = horariosMock.mock.calls.length

    await act(async () => fireEvent.press(screen.getByRole('button', { name: /selecionado$/ })))

    expect(screen.queryByLabelText('Carregando horários')).not.toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Horário 09:00' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Confirmar as 09:00' })).toBeEnabled()
    expect(horariosMock).toHaveBeenCalledTimes(consultasAntes)
  })

  it('consulta a próxima semana e limpa o horário selecionado', async () => {
    await abrir()
    await screen.findByRole('button', { name: 'Horário 09:00' })
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Horário 09:00' })))

    const proximaSemana = new Date()
    proximaSemana.setDate(proximaSemana.getDate() - ((proximaSemana.getDay() + 6) % 7) + 7)
    const data = `${proximaSemana.getFullYear()}-${String(proximaSemana.getMonth() + 1).padStart(2, '0')}-${String(proximaSemana.getDate()).padStart(2, '0')}`
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Próxima semana' })))

    await waitFor(() => expect(horariosMock).toHaveBeenLastCalledWith('prof-1', 'serv-1', data))
    expect(screen.getByRole('button', { name: 'Selecione um horário' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Semana anterior' })).toBeEnabled()
  })

  it('avisa quando a consulta de horários falha e impede a confirmação', async () => {
    horariosMock.mockRejectedValueOnce(new Error('Falha de rede'))
    await abrir()

    expect(await screen.findByText('Não foi possível carregar os horários. Tente novamente.')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Selecione um horário' })).toBeDisabled()
    expect(criarMock).not.toHaveBeenCalled()
  })

  it('avisa quando o funcionamento do estabelecimento não carrega', async () => {
    funcionamentoMock.mockRejectedValueOnce(new Error('Falha de rede'))
    await abrir()

    expect(await screen.findByText('Não foi possível carregar o estabelecimento. Tente novamente.')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Horário 09:00' })).not.toBeOnTheScreen()
    expect(criarMock).not.toHaveBeenCalled()
  })

  it('avisa quando não há horários livres e mantém os horários indisponíveis desabilitados', async () => {
    horariosMock.mockResolvedValueOnce([])
    await abrir()

    expect(await screen.findByText('Não há horários disponíveis neste dia.')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Indisponível às 09:00' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Selecione um horário' })).toBeDisabled()
  })

  it('mostra o motivo da recusa da reserva em português', async () => {
    criarMock.mockRejectedValueOnce(Object.assign(new Error('Request failed with status code 409'), {
      isAxiosError: true,
      response: { status: 409, data: { message: 'Este horário já está ocupado.' } },
    }))
    await abrir()
    await screen.findByRole('button', { name: 'Horário 09:00' })
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Horário 09:00' })))
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Confirmar as 09:00' })))

    expect(await screen.findByText('Este horário já está ocupado.')).toBeOnTheScreen()
    expect(screen.queryByText('Request failed with status code 409')).not.toBeOnTheScreen()
  })

  it('usa uma mensagem em português quando a reserva falha sem resposta', async () => {
    criarMock.mockRejectedValueOnce(new Error('Network Error'))
    await abrir()
    await screen.findByRole('button', { name: 'Horário 09:00' })
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Horário 09:00' })))
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Confirmar as 09:00' })))

    expect(await screen.findByText('Não foi possível confirmar o agendamento. Tente novamente.')).toBeOnTheScreen()
  })

  it('seleciona um slot e cria o agendamento no dia escolhido', async () => {
    await abrir()

    await screen.findByRole('button', { name: 'Horário 09:00' })
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Horário 09:00' })))
    const dia = new Date()
    const data = `${dia.getFullYear()}-${String(dia.getMonth() + 1).padStart(2, '0')}-${String(dia.getDate()).padStart(2, '0')}`
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Confirmar as 09:00' })))

    await waitFor(() => expect(criarMock).toHaveBeenCalledWith({
      profissionalId: 'prof-1',
      servicoId: 'serv-1',
      dataHoraInicio: `${data}T09:00:00`,
    }))
    expect(horariosMock).toHaveBeenLastCalledWith('prof-1', 'serv-1', data)
    expect(screen.getByRole('button', { name: 'Selecione um horário' })).toBeDisabled()
    expect(await screen.findByText('Agendamento confirmado com sucesso.')).toBeOnTheScreen()
  })

  it('mostra erro quando faltam IDs de contexto', async () => {
    await renderRouter({ 'cliente/horarios': EscolhaHorarios }, { initialUrl: '/cliente/horarios' })

    expect(await screen.findByText('Escolha um estabelecimento, serviço e profissional para ver os horários.')).toBeOnTheScreen()
    expect(funcionamentoMock).not.toHaveBeenCalled()
    expect(horariosMock).not.toHaveBeenCalled()
  })
})