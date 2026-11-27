import { Stack, useLocalSearchParams } from 'expo-router'
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library'
import { Text } from 'react-native'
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

function dataLocal(dia: Date): string {
  return `${dia.getFullYear()}-${String(dia.getMonth() + 1).padStart(2, '0')}-${String(dia.getDate()).padStart(2, '0')}`
}

function diaAPartirDeHoje(deslocamento: number): Date {
  const dia = new Date()
  dia.setDate(dia.getDate() + deslocamento)
  return dia
}

function AgendaFalsa() {
  const { agendado } = useLocalSearchParams<{ agendado?: string }>()
  return <Text>Agenda {agendado}</Text>
}

async function abrir() {
  return renderRouter(
    {
      _layout: () => <Stack />,
      'cliente/(tabs)/agenda': AgendaFalsa,
      'cliente/horarios': EscolhaHorarios,
    },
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
    const data = dataLocal(proximaSemana)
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

  it('abre no primeiro dia com horário livre', async () => {
    horariosMock.mockResolvedValueOnce([]).mockResolvedValueOnce([])
    await abrir()

    expect(await screen.findByRole('button', { name: 'Horário 09:00' })).toBeOnTheScreen()
    const diaLivre = diaAPartirDeHoje(2)
    expect(horariosMock.mock.calls.map(([, , data]) => data)).toEqual([
      dataLocal(new Date()),
      dataLocal(diaAPartirDeHoje(1)),
      dataLocal(diaLivre),
    ])
    expect(screen.getByRole('button', { name: new RegExp(`, ${diaLivre.getDate()}, selecionado$`) })).toBeOnTheScreen()
  })

  it('avisa quando não há horários livres nos próximos 60 dias', async () => {
    horariosMock.mockResolvedValue([])
    await abrir()

    expect(await screen.findByText('Não há horários disponíveis nos próximos 60 dias.')).toBeOnTheScreen()
    expect(horariosMock).toHaveBeenCalledTimes(60)
    expect(screen.getByRole('button', { name: 'Selecione um horário' })).toBeDisabled()
  })

  it('avisa quando não há horários livres no dia e mantém os horários indisponíveis desabilitados', async () => {
    await abrir()
    await screen.findByRole('button', { name: 'Horário 09:00' })
    horariosMock.mockResolvedValueOnce([])
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Próxima semana' })))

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
    expect(screen.getByRole('button', { name: 'Horário 10:00' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Selecione um horário' })).toBeDisabled()
    expect(screen).toHavePathname('/cliente/horarios')
  })

  it('limpa o erro da confirmação ao trocar de dia', async () => {
    criarMock.mockRejectedValueOnce(Object.assign(new Error('Request failed with status code 409'), {
      isAxiosError: true,
      response: { status: 409, data: { message: 'Este horário já está ocupado.' } },
    }))
    await abrir()
    await screen.findByRole('button', { name: 'Horário 09:00' })
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Horário 09:00' })))
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Confirmar as 09:00' })))
    await screen.findByText('Este horário já está ocupado.')

    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Próxima semana' })))

    expect(await screen.findByRole('button', { name: 'Horário 09:00' })).toBeOnTheScreen()
    expect(screen.queryByText('Este horário já está ocupado.')).not.toBeOnTheScreen()
  })

  it('usa uma mensagem em português quando a reserva falha sem resposta', async () => {
    criarMock.mockRejectedValueOnce(new Error('Network Error'))
    await abrir()
    await screen.findByRole('button', { name: 'Horário 09:00' })
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Horário 09:00' })))
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Confirmar as 09:00' })))

    expect(await screen.findByText('Não foi possível confirmar o agendamento. Tente novamente.')).toBeOnTheScreen()
  })

  it('cria o agendamento no dia escolhido e volta para a Agenda com o aviso', async () => {
    await abrir()

    await screen.findByRole('button', { name: 'Horário 09:00' })
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Horário 09:00' })))
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Confirmar as 09:00' })))

    await waitFor(() => expect(criarMock).toHaveBeenCalledWith({
      profissionalId: 'prof-1',
      servicoId: 'serv-1',
      dataHoraInicio: `${dataLocal(new Date())}T09:00:00`,
    }))
    expect(await screen.findByText('Agenda 1')).toBeOnTheScreen()
    expect(screen).toHavePathname('/cliente/agenda')
  })

  it('desabilita a volta para o mês e a semana anteriores no período atual', async () => {
    await abrir()
    await screen.findByRole('button', { name: 'Horário 09:00' })

    expect(screen.getByRole('button', { name: 'Mês anterior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Semana anterior' })).toBeDisabled()
  })

  it('mostra erro quando faltam IDs de contexto', async () => {
    await renderRouter({ 'cliente/horarios': EscolhaHorarios }, { initialUrl: '/cliente/horarios' })

    expect(await screen.findByText('Escolha um estabelecimento, serviço e profissional para ver os horários.')).toBeOnTheScreen()
    expect(funcionamentoMock).not.toHaveBeenCalled()
    expect(horariosMock).not.toHaveBeenCalled()
  })
})
