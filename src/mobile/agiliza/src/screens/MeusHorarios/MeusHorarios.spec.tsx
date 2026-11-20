import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library'
import { Text } from 'react-native'
import MeusHorariosRota from '@/app/(logado)/profissional/(tabs)/horarios'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { LayoutTabs } from '@/navigation/LayoutTabs'
import type { Aba } from '@/navigation/tabs'
import { api } from '@/services/api'
import {
  criarMinhaDisponibilidade,
  listarMinhasDisponibilidades,
  removerMinhaDisponibilidade,
  type Disponibilidade,
} from '@/services/disponibilidadesService'
import { buscarMeuFuncionamento } from '@/services/perfilProfissionalService'
import { respondendo } from '@/testes/api'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/components/CampoHora/CampoHora', () => jest.requireActual('@/testes/CampoHoraFalso'))
jest.mock('@/services/perfilProfissionalService', () => ({ buscarMeuFuncionamento: jest.fn() }))

jest.mock('@/services/disponibilidadesService', () => {
  const real = jest.requireActual('@/services/disponibilidadesService')
  return {
    ...real,
    listarMinhasDisponibilidades: jest.fn(),
    criarMinhaDisponibilidade: jest.fn(),
    removerMinhaDisponibilidade: jest.fn(),
  }
})

const funcionamentoMock = jest.mocked(buscarMeuFuncionamento)
const listarMock = jest.mocked(listarMinhasDisponibilidades)
const criarMock = jest.mocked(criarMinhaDisponibilidade)
const removerMock = jest.mocked(removerMinhaDisponibilidade)

const SEGUNDA: Disponibilidade = { id: 'd-1', diaSemana: 1, horaInicio: '09:00:00', horaFim: '12:00:00' }
const TERCA: Disponibilidade = { id: 'd-2', diaSemana: 2, horaInicio: '14:00:00', horaFim: '18:00:00' }
const APOIO = 'Esses horários serão usados para calcular os horários disponíveis para agendamento.'
const VAZIO = 'Nenhum horário semanal cadastrado. Sem horário, você não aparece para os clientes.'
const ERRO_CARGA = 'Não foi possível carregar os horários.'

const ABAS: Aba[] = [
  { rota: 'horarios', rotulo: 'Disponibilidade', icone: 'relogio', habilitada: true },
  { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
]

function responder({ horarios = [SEGUNDA], comFuncionamento = true } = {}) {
  funcionamentoMock.mockResolvedValue(
    comFuncionamento ? { horarioAbertura: '08:00:00', horarioFechamento: '20:00:00' } : undefined,
  )
  listarMock.mockResolvedValue(horarios)
}

async function erroDaApi(status: number, data?: unknown) {
  const original = api.defaults.adapter
  api.defaults.adapter = respondendo(status, data)
  const erro = await api.get('/qualquer').catch((falha: unknown) => falha)
  api.defaults.adapter = original
  return erro
}

async function abrir() {
  return renderRouter(
    {
      'profissional/_layout': LayoutStacks,
      'profissional/(tabs)/_layout': () => <LayoutTabs abas={ABAS} />,
      'profissional/(tabs)/horarios': MeusHorariosRota,
      'profissional/(tabs)/perfil': () => <Text>Tela do perfil</Text>,
    },
    { initialUrl: '/profissional/horarios' },
  )
}

async function abrirCarregado() {
  await abrir()
  await screen.findByText(APOIO)
}

function aba(rotulo: string) {
  return screen.getByLabelText(new RegExp(`^${rotulo}, tab, `))
}

async function trocarDeAbaEVoltar() {
  await fireEvent.press(aba('Perfil'))
  await screen.findByText('Tela do perfil')
  await fireEvent.press(aba('Disponibilidade'))
}

async function puxar(testID: string) {
  const rolagem = screen.getByTestId(testID)
  await act(async () => {
    rolagem.props.refreshControl.props.onRefresh()
  })
}

const removerSegunda = async () => {
  await fireEvent.press(screen.getByRole('button', { name: 'Remover horário de segunda-feira, das 09:00 às 12:00' }))
  await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))
}

describe('MeusHorarios', () => {
  beforeEach(() => {
    funcionamentoMock.mockReset()
    listarMock.mockReset()
    criarMock.mockReset()
    removerMock.mockReset()
  })

  it('mostra só o indicador enquanto a primeira carga não termina', async () => {
    listarMock.mockReturnValue(new Promise(() => undefined))
    funcionamentoMock.mockReturnValue(new Promise(() => undefined))

    await abrir()

    expect(screen.getByLabelText('Carregando horários')).toBeOnTheScreen()
    expect(screen.queryByText('Adicionar horário semanal')).not.toBeOnTheScreen()
  })

  it('busca os próprios horários e o funcionamento do estabelecimento', async () => {
    responder()

    await abrirCarregado()

    expect(listarMock).toHaveBeenCalledTimes(1)
    expect(funcionamentoMock).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Funcionamento do estabelecimento: 08:00 às 20:00')).toBeOnTheScreen()
    expect(screen.getByLabelText('Início')).toHaveDisplayValue('08:00')
    expect(screen.getByLabelText('Fim')).toHaveDisplayValue('20:00')
    expect(within(screen.getByTestId('lista-horarios')).getByText('09:00 às 12:00')).toBeOnTheScreen()
  })

  it('não mostra o funcionamento quando o estabelecimento não tem horário cadastrado', async () => {
    responder({ comFuncionamento: false })

    await abrirCarregado()

    expect(screen.queryByText(/Funcionamento do estabelecimento/)).not.toBeOnTheScreen()
  })

  it('avisa que o profissional não aparece para os clientes sem horários', async () => {
    responder({ horarios: [] })

    await abrir()

    expect(await screen.findByText(VAZIO)).toBeOnTheScreen()
  })

  it('adiciona o horário pela rota do profissional e o mostra na lista', async () => {
    responder()
    criarMock.mockResolvedValue({ id: 'd-3', diaSemana: 3, horaInicio: '10:00:00', horaFim: '11:00:00' })
    await abrirCarregado()

    await fireEvent.press(screen.getByRole('radio', { name: 'Quarta-feira' }))
    await fireEvent.changeText(screen.getByLabelText('Início'), '10:00')
    await fireEvent.changeText(screen.getByLabelText('Fim'), '11:00')
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar horário' }))

    expect(criarMock).toHaveBeenCalledWith({ diaSemana: 3, horaInicio: '10:00', horaFim: '11:00' })
    expect(await screen.findByText('Quarta-feira')).toBeOnTheScreen()
    expect(screen.getByText('10:00 às 11:00')).toBeOnTheScreen()
  })

  it('mostra a mensagem da API no alerta do cartão quando ela recusa o horário', async () => {
    responder()
    criarMock.mockRejectedValue(await erroDaApi(400, { message: 'O estabelecimento não funciona na quarta-feira.' }))
    await abrirCarregado()

    await fireEvent.press(screen.getByRole('radio', { name: 'Quarta-feira' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar horário' }))

    expect(
      await within(screen.getByTestId('alerta-horario')).findByText('O estabelecimento não funciona na quarta-feira.'),
    ).toBeOnTheScreen()
  })

  it('remove o horário pela rota do profissional e o tira da lista', async () => {
    responder()
    removerMock.mockResolvedValue()
    await abrirCarregado()

    await removerSegunda()

    expect(removerMock).toHaveBeenCalledWith('d-1')
    expect(await screen.findByText(VAZIO)).toBeOnTheScreen()
  })

  it('mostra a mensagem da API no alerta do cartão e mantém o horário quando a remoção falha', async () => {
    responder()
    removerMock.mockRejectedValue(await erroDaApi(404, { message: 'Disponibilidade não encontrada' }))
    await abrirCarregado()

    await removerSegunda()

    expect(
      await within(screen.getByTestId('alerta-horario')).findByText('Disponibilidade não encontrada'),
    ).toBeOnTheScreen()
    expect(within(screen.getByTestId('lista-horarios')).getByText('09:00 às 12:00')).toBeOnTheScreen()
  })

  it.each([
    ['os horários', () => listarMock.mockRejectedValue(new Error('falhou'))],
    ['o perfil', () => funcionamentoMock.mockRejectedValue(new Error('falhou'))],
  ])('mostra só o erro de carga quando %s não carregam na primeira carga', async (_caso, falhar) => {
    responder()
    falhar()

    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.queryByText('Adicionar horário semanal')).not.toBeOnTheScreen()
    expect(screen.queryByText('Horários cadastrados')).not.toBeOnTheScreen()
  })

  it('tenta de novo ao puxar depois da falha da primeira carga', async () => {
    listarMock.mockRejectedValue(new Error('falhou'))
    funcionamentoMock.mockResolvedValue(undefined)
    await abrir()
    await screen.findByText(ERRO_CARGA)
    responder()

    await puxar('erro-horarios')

    expect(await screen.findByText(APOIO)).toBeOnTheScreen()
    expect(screen.queryByText(ERRO_CARGA)).not.toBeOnTheScreen()
  })

  it('recarrega ao voltar para a aba, sem o indicador e sem perder o dia escolhido', async () => {
    responder()
    await abrirCarregado()
    await fireEvent.press(screen.getByRole('radio', { name: 'Quarta-feira' }))
    responder({ horarios: [SEGUNDA, TERCA] })

    await trocarDeAbaEVoltar()

    expect(await screen.findByText('14:00 às 18:00')).toBeOnTheScreen()
    expect(screen.queryByLabelText('Carregando horários')).not.toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: 'Quarta-feira' })).toBeChecked()
    expect(listarMock).toHaveBeenCalledTimes(2)
    expect(funcionamentoMock).toHaveBeenCalledTimes(2)
  })

  it('recarrega ao puxar, sem o indicador', async () => {
    responder()
    await abrirCarregado()
    responder({ horarios: [TERCA] })

    await puxar('editor-horarios')

    expect(await screen.findByText('14:00 às 18:00')).toBeOnTheScreen()
    expect(screen.queryByText('09:00 às 12:00')).not.toBeOnTheScreen()
    expect(screen.queryByLabelText('Carregando horários')).not.toBeOnTheScreen()
    expect(screen.getByTestId('editor-horarios').props.refreshControl.props.refreshing).toBe(false)
  })

  it('mantém a lista com o alerta no topo quando uma recarga falha, e tira o alerta na próxima carga', async () => {
    responder()
    await abrirCarregado()
    listarMock.mockRejectedValue(new Error('falhou'))

    await puxar('editor-horarios')

    expect(await screen.findByText(ERRO_CARGA)).toBeOnTheScreen()
    expect(within(screen.getByTestId('lista-horarios')).getByText('09:00 às 12:00')).toBeOnTheScreen()
    expect(screen.getByText('Adicionar horário semanal')).toBeOnTheScreen()
    responder({ horarios: [SEGUNDA, TERCA] })

    await trocarDeAbaEVoltar()

    expect(await screen.findByText('14:00 às 18:00')).toBeOnTheScreen()
    expect(screen.queryByText(ERRO_CARGA)).not.toBeOnTheScreen()
  })
})
