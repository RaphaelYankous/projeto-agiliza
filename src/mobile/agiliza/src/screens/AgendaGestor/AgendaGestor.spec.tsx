import { fireEvent, renderRouter, screen } from 'expo-router/testing-library'
import { Stack } from 'expo-router'
import { dataDeHoje, formatarParaISO } from '@/utils/datas'
import { buscarMeuEstabelecimento, type MeuEstabelecimento } from '@/services/estabelecimentoService'
import { listarProfissionais, type ProfissionalDaLista } from '@/services/profissionaisService'
import { consultarAgendaDoProfissional, type AgendaDoProfissional } from '@/services/agendaGestorService'
import { AgendaGestor } from './AgendaGestor'

jest.mock('@/services/estabelecimentoService', () => ({
  buscarMeuEstabelecimento: jest.fn(),
}))

jest.mock('@/services/profissionaisService', () => {
  const real = jest.requireActual('@/services/profissionaisService')
  return { ...real, listarProfissionais: jest.fn() }
})

jest.mock('@/services/agendaGestorService', () => {
  const real = jest.requireActual('@/services/agendaGestorService')
  return { ...real, consultarAgendaDoProfissional: jest.fn() }
})

const buscarMeuEstabelecimentoMock = jest.mocked(buscarMeuEstabelecimento)
const listarProfissionaisMock = jest.mocked(listarProfissionais)
const consultarAgendaMock = jest.mocked(consultarAgendaDoProfissional)

const ESTABELECIMENTO: MeuEstabelecimento = { id: 'est-1', fidelidade: true }
const CARLA: ProfissionalDaLista = {
  id: 'prof-1',
  nome: 'Carla',
  sobrenome: 'Mendes',
  email: 'carla@email.com',
  foto: null,
  servicos: [{ id: 'srv-1', nome: 'Corte' }],
  temHorarios: true,
}
const RAFAEL: ProfissionalDaLista = {
  id: 'prof-2',
  nome: 'Rafael',
  sobrenome: 'Souza',
  email: 'rafael@email.com',
  foto: null,
  servicos: [{ id: 'srv-2', nome: 'Barba' }],
  temHorarios: true,
}

function agenda(data = dataDeHoje(), agendamentos: AgendaDoProfissional['agendamentos'] = [], bloqueios: AgendaDoProfissional['bloqueios'] = []): AgendaDoProfissional {
  return {
    data,
    fidelidade: true,
    disponibilidades: [],
    bloqueios,
    agendamentos,
  }
}

const ATENDIMENTO = {
  id: 'ag-1',
  horaInicio: `${dataDeHoje()}T10:00:00`,
  horaFim: `${dataDeHoje()}T11:00:00`,
  cliente: 'João Silva',
  servico: 'Corte',
  status: 0 as const,
}

function proximoDia(data: string) {
  const destino = new Date(`${data}T12:00:00`)
  destino.setDate(destino.getDate() + 1)
  return formatarParaISO(destino)
}

async function abrir() {
  return renderRouter(
    {
      _layout: () => <Stack />,
      'gestor/(tabs)/agenda': AgendaGestor,
    },
    { initialUrl: '/gestor/agenda' },
  )
}

async function abrirCarregada(dados = agenda(dataDeHoje(), [ATENDIMENTO])) {
  buscarMeuEstabelecimentoMock.mockResolvedValue(ESTABELECIMENTO)
  listarProfissionaisMock.mockResolvedValue([CARLA, RAFAEL])
  consultarAgendaMock.mockResolvedValue(dados)
  await abrir()
  await screen.findByText('João Silva')
}

describe('AgendaGestor', () => {
  beforeEach(() => {
    buscarMeuEstabelecimentoMock.mockReset()
    listarProfissionaisMock.mockReset()
    consultarAgendaMock.mockReset()
  })

  it('mostra o indicador durante a carga inicial', async () => {
    buscarMeuEstabelecimentoMock.mockReturnValue(new Promise(() => {}))

    await abrir()

    expect(screen.getByLabelText('Carregando profissionais')).toBeOnTheScreen()
    expect(screen.queryByText('Agenda dos profissionais')).not.toBeOnTheScreen()
  })

  it('lista profissionais, seleciona outro e consulta a agenda pela data', async () => {
    await abrirCarregada()

    expect(screen.getByRole('button', { name: 'Agenda de Carla Mendes' })).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Agenda de Rafael Souza' }))

    expect(consultarAgendaMock).toHaveBeenLastCalledWith('prof-2', dataDeHoje())
    expect(screen.getByText('Agenda de Rafael Souza')).toBeOnTheScreen()
  })

  it('navega entre dias e volta para Hoje', async () => {
    await abrirCarregada()

    await fireEvent.press(screen.getByRole('button', { name: 'Próximo dia' }))
    expect(consultarAgendaMock).toHaveBeenLastCalledWith('prof-1', proximoDia(dataDeHoje()))

    await fireEvent.press(screen.getByRole('button', { name: 'Hoje' }))
    expect(consultarAgendaMock).toHaveBeenLastCalledWith('prof-1', dataDeHoje())
  })

  it('exibe atendimentos e bloqueios do dia', async () => {
    await abrirCarregada(agenda(
      dataDeHoje(),
      [ATENDIMENTO],
      [{ id: 'bloq-1', data: dataDeHoje(), horaInicio: '12:00', horaFim: '13:00', motivo: 'Almoço' }],
    ))

    expect(screen.getByText('João Silva')).toBeOnTheScreen()
    expect(screen.getByText('Corte')).toBeOnTheScreen()
    expect(screen.getByText('Bloqueios do dia')).toBeOnTheScreen()
    expect(screen.getByText('12:00 às 13:00 · Almoço')).toBeOnTheScreen()
  })

  it('mostra o estado vazio quando não há profissionais', async () => {
    buscarMeuEstabelecimentoMock.mockResolvedValue(ESTABELECIMENTO)
    listarProfissionaisMock.mockResolvedValue([])

    await abrir()

    expect(await screen.findByText('Nenhum profissional cadastrado')).toBeOnTheScreen()
  })

  it('mostra o estado sem estabelecimento', async () => {
    buscarMeuEstabelecimentoMock.mockResolvedValue(null)

    await abrir()

    expect(await screen.findByText('Nenhum estabelecimento vinculado')).toBeOnTheScreen()
  })

  it('mostra o erro ao carregar a equipe', async () => {
    buscarMeuEstabelecimentoMock.mockRejectedValue(new Error('falhou'))

    await abrir()

    expect(await screen.findByText('Não foi possível carregar os profissionais da equipe.')).toBeOnTheScreen()
  })
})
