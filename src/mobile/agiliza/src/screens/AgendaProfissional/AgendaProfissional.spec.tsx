import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library'
import { Text } from 'react-native'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { LayoutTabs } from '@/navigation/LayoutTabs'
import { ABAS } from '@/navigation/tabs'
import {
  consultarMinhaAgenda,
  type AgendaDoDia,
} from '@/services/agendaProfissionalService'
import {
  STATUS_AGENDAMENTO,
  cancelarAgendamento,
  marcarNaoCompareceu,
} from '@/services/agendamentosService'
import { criarBloqueio, removerBloqueio } from '@/services/bloqueiosService'
import { AgendaProfissional } from './AgendaProfissional'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

jest.mock('@/services/agendaProfissionalService', () => {
  const real = jest.requireActual('@/services/agendaProfissionalService')
  return { ...real, consultarMinhaAgenda: jest.fn() }
})

jest.mock('@/services/bloqueiosService', () => {
  const real = jest.requireActual('@/services/bloqueiosService')
  return { ...real, criarBloqueio: jest.fn(), removerBloqueio: jest.fn() }
})

jest.mock('@/services/agendamentosService', () => {
  const real = jest.requireActual('@/services/agendamentosService')
  return { ...real, cancelarAgendamento: jest.fn(), marcarNaoCompareceu: jest.fn() }
})

const consultarMock = jest.mocked(consultarMinhaAgenda)
const criarMock = jest.mocked(criarBloqueio)
const removerMock = jest.mocked(removerBloqueio)
const cancelarMock = jest.mocked(cancelarAgendamento)
const marcarMock = jest.mocked(marcarNaoCompareceu)

const HOJE = '2026-11-24'

function agendaDoDia(data = HOJE): AgendaDoDia {
  return {
    data,
    fidelidade: true,
    disponibilidades: [{ horaInicio: '09:00', horaFim: '12:00' }],
    bloqueios: [{ id: 'b-1', horaInicio: '11:00', horaFim: '11:30', motivo: 'Almoço' }],
    agendamentos: [
      {
        id: 'a-1',
        horaInicio: `${data}T09:00:00`,
        horaFim: `${data}T09:30:00`,
        cliente: 'Roberto',
        servico: 'Corte',
        status: STATUS_AGENDAMENTO.PENDENTE,
      },
      {
        id: 'a-2',
        horaInicio: `${data}T10:30:00`,
        horaFim: `${data}T11:00:00`,
        cliente: 'Ana',
        servico: 'Barba',
        status: STATUS_AGENDAMENTO.PENDENTE,
      },
    ],
  }
}

function responder(agenda: AgendaDoDia = agendaDoDia()) {
  consultarMock.mockImplementation(async (data) =>
    agenda.data === data ? agenda : { ...agenda, data },
  )
}

async function abrir() {
  return renderRouter(
    {
      'profissional/_layout': LayoutStacks,
      'profissional/(tabs)/_layout': () => <LayoutTabs abas={ABAS.profissional} />,
      'profissional/(tabs)/agenda': AgendaProfissional,
      'profissional/(tabs)/horarios': () => <Text>Tela de horários</Text>,
      'profissional/(tabs)/bloqueios': () => <Text>Tela de bloqueios</Text>,
      'profissional/(tabs)/perfil': () => <Text>Tela de perfil</Text>,
    },
    { initialUrl: '/profissional/agenda' },
  )
}

async function abrirCarregado() {
  await abrir()
  await screen.findByText('Roberto • Corte')
}

async function puxar(testID: string) {
  const rolagem = screen.getByTestId(testID)
  await act(async () => {
    rolagem.props.refreshControl.props.onRefresh()
  })
}

describe('AgendaProfissional', () => {
  beforeEach(() => {
    jest.useFakeTimers({
      now: new Date(2026, 10, 24, 10, 0),
      doNotFake: ['nextTick', 'setImmediate'],
    })
    consultarMock.mockReset()
    criarMock.mockReset().mockResolvedValue({ id: 'b-9', data: HOJE, horaInicio: '09:30', horaFim: '10:00', motivo: null })
    removerMock.mockReset().mockResolvedValue()
    cancelarMock.mockReset().mockResolvedValue()
    marcarMock.mockReset().mockResolvedValue()
    responder()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('mostra o indicador enquanto carrega a agenda do dia', async () => {
    consultarMock.mockReturnValue(new Promise(() => undefined))

    await abrir()

    expect(screen.getByLabelText('Carregando agenda')).toBeOnTheScreen()
    expect(screen.queryByTestId('grade-agenda')).not.toBeOnTheScreen()
  })

  it('abre no dia de hoje e mostra a grade com livres, atendimentos e bloqueios', async () => {
    await abrirCarregado()

    expect(consultarMock).toHaveBeenCalledWith(HOJE)
    expect(screen.getByRole('heading', { name: 'Minha agenda' })).toBeOnTheScreen()
    expect(screen.getByRole('header', { name: 'Hoje' })).toBeOnTheScreen()
    expect(screen.getByText('Roberto • Corte')).toBeOnTheScreen()
    expect(screen.getByText('Ana • Barba')).toBeOnTheScreen()
    expect(screen.getByText('Bloqueado (Almoço)')).toBeOnTheScreen()
    expect(screen.getAllByText('Livre').length).toBeGreaterThan(0)
  })

  it('bloqueia um horário livre com o motivo informado', async () => {
    await abrirCarregado()

    await fireEvent.press(screen.getByLabelText('09:30 a 10:00: Livre, bloquear horário'))

    expect(screen.getByRole('header', { name: 'Bloquear horário' })).toBeOnTheScreen()
    await fireEvent.changeText(screen.getByLabelText('Motivo (opcional)'), '  Almoço  ')
    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar bloqueio' }))

    expect(criarMock).toHaveBeenCalledWith({
      data: HOJE,
      horaInicio: '09:30',
      horaFim: '10:00',
      motivo: 'Almoço',
    })
    expect(await screen.findByText('Horário bloqueado com sucesso.')).toBeOnTheScreen()
  })

  it('remove um bloqueio pelo detalhe da grade', async () => {
    await abrirCarregado()

    await fireEvent.press(screen.getByLabelText('11:00 a 11:30: Bloqueado, Almoço, ver detalhes'))

    expect(screen.getByRole('header', { name: 'Horário bloqueado' })).toBeOnTheScreen()
    expect(screen.getByText('Motivo: Almoço')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Remover bloqueio' }))

    expect(removerMock).toHaveBeenCalledWith('b-1')
    expect(await screen.findByText('Bloqueio removido.')).toBeOnTheScreen()
  })

  it('marca um atendimento já iniciado como não compareceu', async () => {
    await abrirCarregado()

    await fireEvent.press(screen.getByLabelText('09:00 a 09:30: Roberto, Corte, ver detalhes'))

    expect(screen.getByRole('header', { name: 'Atendimento agendado' })).toBeOnTheScreen()
    expect(screen.getByText('pendente')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Cancelar agendamento' })).not.toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'Não compareceu' }))

    expect(screen.getByRole('header', { name: 'Marcar como não compareceu?' })).toBeOnTheScreen()
    expect(screen.getByText(/Esta marcação é definitiva e não pode ser desfeita\./)).toBeOnTheScreen()
    expect(screen.getByText(/não vai receber os pontos de fidelidade/)).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar não compareceu' }))

    expect(marcarMock).toHaveBeenCalledWith('a-1')
    expect(await screen.findByText('Atendimento marcado como não compareceu.')).toBeOnTheScreen()
  })

  it('cancela um atendimento futuro após confirmação', async () => {
    await abrirCarregado()

    await fireEvent.press(screen.getByLabelText('10:30 a 11:00: Ana, Barba, ver detalhes'))

    expect(screen.getByRole('button', { name: 'Cancelar agendamento' })).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Não compareceu' })).not.toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar agendamento' }))

    expect(screen.getByRole('header', { name: 'Cancelar agendamento?' })).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar cancelamento' }))

    expect(cancelarMock).toHaveBeenCalledWith('a-2')
    expect(await screen.findByText('Agendamento cancelado com sucesso.')).toBeOnTheScreen()
  })

  it('mostra o erro da primeira carga e deixa tentar de novo', async () => {
    consultarMock.mockRejectedValueOnce(new Error('falhou'))

    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível acessar a agenda. Tente novamente.',
    )

    consultarMock.mockResolvedValueOnce(agendaDoDia())
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Roberto • Corte')).toBeOnTheScreen()
  })

  it('troca de dia pelo seletor da semana e volta para hoje', async () => {
    await abrirCarregado()

    await fireEvent.press(screen.getByLabelText(/^Qua, 25/))

    expect(await screen.findByRole('header', { name: '25/11/2026' })).toBeOnTheScreen()
    expect(consultarMock).toHaveBeenLastCalledWith('2026-11-25')

    await fireEvent.press(screen.getByRole('button', { name: 'Ir para hoje' }))

    expect(await screen.findByRole('header', { name: 'Hoje' })).toBeOnTheScreen()
    expect(consultarMock).toHaveBeenLastCalledWith(HOJE)
  })

  it('navega para a semana seguinte', async () => {
    await abrirCarregado()

    await fireEvent.press(screen.getByRole('button', { name: 'Próxima semana' }))

    expect(consultarMock).toHaveBeenLastCalledWith('2026-11-30')
  })

  it('recarrega ao puxar a agenda para baixo', async () => {
    await abrirCarregado()

    await puxar('tela-agenda')

    expect(consultarMock).toHaveBeenCalledTimes(2)
  })

  it('preserva a grade quando a recarga falha e remove o alerta na recuperação', async () => {
    await abrirCarregado()
    consultarMock.mockRejectedValueOnce(new Error('sem conexão'))

    await puxar('tela-agenda')

    expect(await screen.findByText('Não foi possível atualizar a agenda.')).toBeOnTheScreen()
    expect(screen.getByText('Roberto • Corte')).toBeOnTheScreen()

    await puxar('tela-agenda')

    expect(screen.queryByText('Não foi possível atualizar a agenda.')).not.toBeOnTheScreen()
    expect(screen.getByText('Roberto • Corte')).toBeOnTheScreen()
  })

  it('ignora a resposta atrasada de um dia anterior', async () => {
    let resolver!: (agenda: AgendaDoDia) => void
    consultarMock.mockImplementationOnce(() => new Promise((resolve) => { resolver = resolve }))
    await abrir()

    const amanha = agendaDoDia('2026-11-25')
    amanha.agendamentos = [{ ...amanha.agendamentos[0], cliente: 'Marina' }]
    consultarMock.mockResolvedValueOnce(amanha)
    await fireEvent.press(screen.getByLabelText(/^Qua, 25/))
    expect(await screen.findByText('Marina • Corte')).toBeOnTheScreen()

    await act(async () => resolver(agendaDoDia()))

    expect(screen.getByText('Marina • Corte')).toBeOnTheScreen()
    expect(screen.queryByText('Roberto • Corte')).not.toBeOnTheScreen()
  })

  it('ignora consultas que terminam depois de sair da aba', async () => {
    let resolver!: (agenda: AgendaDoDia) => void
    consultarMock.mockImplementationOnce(() => new Promise((resolve) => { resolver = resolve }))
    await abrir()
    await fireEvent.press(screen.getByLabelText(/^Perfil, tab, /))
    await screen.findByText('Tela de perfil')

    await act(async () => resolver(agendaDoDia()))
    consultarMock.mockRejectedValueOnce(new Error('sem conexão'))
    await fireEvent.press(screen.getByLabelText(/^Agenda, tab, /))

    expect(await screen.findByRole('button', { name: 'Tentar novamente' })).toBeOnTheScreen()
    expect(screen.queryByText('Roberto • Corte')).not.toBeOnTheScreen()
  })

  it('reavalia as ações pelo horário atual ao abrir o atendimento', async () => {
    await abrirCarregado()
    jest.setSystemTime(new Date(2026, 10, 24, 10, 31))

    await fireEvent.press(screen.getByLabelText('10:30 a 11:00: Ana, Barba, ver detalhes'))

    expect(screen.queryByRole('button', { name: 'Cancelar agendamento' })).not.toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Não compareceu' })).toBeOnTheScreen()
  })

  it('mantém o painel aberto com erro e permite tentar bloquear novamente', async () => {
    await abrirCarregado()
    criarMock.mockRejectedValueOnce(new Error('falhou'))
    await fireEvent.press(screen.getByLabelText('09:30 a 10:00: Livre, bloquear horário'))
    await fireEvent.changeText(screen.getByLabelText('Motivo (opcional)'), 'Pausa')
    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar bloqueio' }))

    expect(await screen.findByText('Não foi possível salvar o bloqueio.')).toBeOnTheScreen()
    expect(screen.getByLabelText('Motivo (opcional)')).toHaveProp('value', 'Pausa')
    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar bloqueio' }))

    expect(await screen.findByText('Horário bloqueado com sucesso.')).toBeOnTheScreen()
    expect(criarMock).toHaveBeenCalledTimes(2)
  })

  it('avisa quando o profissional não atende no dia e leva aos bloqueios', async () => {
    consultarMock.mockResolvedValue({
      data: HOJE,
      disponibilidades: [],
      bloqueios: [],
      agendamentos: [],
    })

    const rotas = await abrir()

    expect(await screen.findByText('Sem horários de atendimento neste dia.')).toBeOnTheScreen()
    expect(
      screen.getByText('Seus horários de atendimento ainda não foram configurados para este dia da semana.'),
    ).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('link', { name: 'Adicionar ou gerenciar bloqueios' }))

    expect(await screen.findByText('Tela de bloqueios')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/profissional/bloqueios')
  })

  it('lista os bloqueios do dia quando não há horário de atendimento', async () => {
    consultarMock.mockResolvedValue({
      data: HOJE,
      disponibilidades: [],
      bloqueios: [{ id: 'b-2', horaInicio: null, horaFim: null, motivo: 'Folga' }],
      agendamentos: [],
    })

    await abrir()

    expect(await screen.findByRole('header', { name: 'Bloqueios do dia' })).toBeOnTheScreen()
    await fireEvent.press(screen.getByLabelText('Dia inteiro, Folga, ver detalhes'))

    expect(screen.getByRole('header', { name: 'Horário bloqueado' })).toBeOnTheScreen()
    expect(screen.getByText(/^Dia inteiro · Terça-feira, 24 de novembro$/)).toBeOnTheScreen()
  })
})
