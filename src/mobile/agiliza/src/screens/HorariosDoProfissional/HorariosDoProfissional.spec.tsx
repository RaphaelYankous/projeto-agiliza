import { fireEvent, renderRouter, screen, within } from 'expo-router/testing-library'
import { Text } from 'react-native'
import HorariosDoProfissionalRota from '@/app/(logado)/gestor/profissionais/[id]/horarios'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import {
  criarDisponibilidade,
  listarDisponibilidades,
  removerDisponibilidade,
  type Disponibilidade,
} from '@/services/disponibilidadesService'
import { buscarMeuEstabelecimento } from '@/services/estabelecimentoService'
import { ProfissionalError, buscarProfissional, type ProfissionalDetalhe } from '@/services/profissionaisService'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/components/CampoHora/CampoHora', () => jest.requireActual('@/testes/CampoHoraFalso'))
jest.mock('@/services/estabelecimentoService', () => ({ buscarMeuEstabelecimento: jest.fn() }))

jest.mock('@/services/profissionaisService', () => {
  const real = jest.requireActual('@/services/profissionaisService')
  return { ...real, buscarProfissional: jest.fn() }
})

jest.mock('@/services/disponibilidadesService', () => {
  const real = jest.requireActual('@/services/disponibilidadesService')
  return {
    ...real,
    listarDisponibilidades: jest.fn(),
    criarDisponibilidade: jest.fn(),
    removerDisponibilidade: jest.fn(),
  }
})

const buscarEstabelecimentoMock = jest.mocked(buscarMeuEstabelecimento)
const buscarProfissionalMock = jest.mocked(buscarProfissional)
const listarMock = jest.mocked(listarDisponibilidades)
const criarMock = jest.mocked(criarDisponibilidade)
const removerMock = jest.mocked(removerDisponibilidade)

const PROFISSIONAL: ProfissionalDetalhe = {
  id: 'prof-1',
  nome: 'Carla',
  sobrenome: 'Mendes',
  email: 'carla.mendes@email.com',
  cpf: '52998224725',
  telefone: '31988881001',
  foto: null,
  servicos: [],
}
const SEGUNDA: Disponibilidade = { id: 'd-1', diaSemana: 1, horaInicio: '09:00:00', horaFim: '12:00:00' }
const APOIO = 'Esses horários serão usados para calcular os horários disponíveis para agendamento.'
const VAZIO = 'Nenhum horário semanal cadastrado. Sem horário, o profissional não aparece para os clientes.'
const ERRO_CARGA = 'Não foi possível carregar os horários.'

function responder({ horarios = [SEGUNDA], abertura = '08:00:00' as string | null } = {}) {
  buscarEstabelecimentoMock.mockResolvedValue({
    id: 'est-1',
    fidelidade: true,
    horarioAbertura: abertura,
    horarioFechamento: abertura ? '20:00:00' : null,
  })
  buscarProfissionalMock.mockResolvedValue(PROFISSIONAL)
  listarMock.mockResolvedValue(horarios)
}

async function abrir(url = '/gestor/profissionais/prof-1/horarios?nome=Carla%20Mendes') {
  return renderRouter(
    {
      'gestor/_layout': LayoutStacks,
      'gestor/(tabs)/_layout': () => <Text>Abas</Text>,
      'gestor/profissionais/[id]/horarios': HorariosDoProfissionalRota,
    },
    { initialUrl: url },
  )
}

function tituloDaPilha() {
  const cabecalhos = screen.container.queryAll((elemento) => elemento.type === 'RNSScreenStackHeaderConfig')
  return cabecalhos.at(-1)?.props.title
}

describe('HorariosDoProfissional', () => {
  beforeEach(() => {
    buscarEstabelecimentoMock.mockReset()
    buscarProfissionalMock.mockReset()
    listarMock.mockReset()
    criarMock.mockReset()
    removerMock.mockReset()
  })

  it('mostra só o indicador e o nome recebido no cabeçalho enquanto carrega', async () => {
    buscarEstabelecimentoMock.mockReturnValue(new Promise(() => undefined))

    await abrir()

    expect(screen.getByLabelText('Carregando horários')).toBeOnTheScreen()
    expect(screen.queryByText('Adicionar horário semanal')).not.toBeOnTheScreen()
    expect(tituloDaPilha()).toBe('Carla Mendes')
  })

  it('busca o profissional do estabelecimento e os horários dele', async () => {
    responder()

    await abrir()
    await screen.findByText(APOIO)

    expect(buscarProfissionalMock).toHaveBeenCalledWith('est-1', 'prof-1')
    expect(listarMock).toHaveBeenCalledWith('prof-1')
    expect(screen.getByText('Funcionamento do estabelecimento: 08:00 às 20:00')).toBeOnTheScreen()
    expect(screen.getByText('09:00 às 12:00')).toBeOnTheScreen()
  })

  it('usa o nome da API no cabeçalho, inclusive sem o nome no endereço', async () => {
    responder()

    await abrir('/gestor/profissionais/prof-1/horarios')
    await screen.findByText(APOIO)

    expect(tituloDaPilha()).toBe('Carla Mendes')
  })

  it('não mostra o funcionamento quando o estabelecimento não tem horário cadastrado', async () => {
    responder({ abertura: null })

    await abrir()
    await screen.findByText(APOIO)

    expect(screen.queryByText(/Funcionamento do estabelecimento/)).not.toBeOnTheScreen()
    expect(screen.getByLabelText('Início')).toHaveDisplayValue('08:00')
  })

  it('mostra o aviso do gestor quando o profissional não tem horários', async () => {
    responder({ horarios: [] })

    await abrir()

    expect(await screen.findByText(VAZIO)).toBeOnTheScreen()
  })

  it.each([
    ['Profissional não encontrado.'],
    ['Você não tem permissão para acessar este profissional.'],
    ['Não foi possível carregar o profissional. Verifique sua conexão e tente novamente.'],
  ])('mostra só "%s" quando a busca do profissional falha', async (mensagem) => {
    responder()
    buscarProfissionalMock.mockRejectedValue(new ProfissionalError(mensagem))

    await abrir()

    expect(await screen.findByText(mensagem)).toBeOnTheScreen()
    expect(screen.queryByText('Adicionar horário semanal')).not.toBeOnTheScreen()
    expect(screen.queryByText('Horários cadastrados')).not.toBeOnTheScreen()
  })

  it('mostra só o erro de carga quando os horários não carregam', async () => {
    responder()
    listarMock.mockRejectedValue(new Error('falhou'))

    await abrir()

    expect(await screen.findByText(ERRO_CARGA)).toBeOnTheScreen()
    expect(screen.queryByText('Adicionar horário semanal')).not.toBeOnTheScreen()
  })

  it('mostra só o erro de carga quando o estabelecimento não carrega', async () => {
    buscarEstabelecimentoMock.mockRejectedValue(new Error('falhou'))

    await abrir()

    expect(await screen.findByText(ERRO_CARGA)).toBeOnTheScreen()
    expect(buscarProfissionalMock).not.toHaveBeenCalled()
  })

  it('adiciona o horário pelo profissional e o mostra na lista', async () => {
    responder()
    criarMock.mockResolvedValue({ id: 'd-2', diaSemana: 3, horaInicio: '10:00:00', horaFim: '11:00:00' })
    await abrir()
    await screen.findByText(APOIO)

    await fireEvent.press(screen.getByRole('radio', { name: 'Quarta-feira' }))
    await fireEvent.changeText(screen.getByLabelText('Início'), '10:00')
    await fireEvent.changeText(screen.getByLabelText('Fim'), '11:00')
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar horário' }))

    expect(criarMock).toHaveBeenCalledWith('prof-1', { diaSemana: 3, horaInicio: '10:00', horaFim: '11:00' })
    expect(await screen.findByText('Quarta-feira')).toBeOnTheScreen()
    expect(screen.getByText('10:00 às 11:00')).toBeOnTheScreen()
  })

  it('remove o horário pelo id e o tira da lista', async () => {
    responder()
    removerMock.mockResolvedValue()
    await abrir()
    await screen.findByText(APOIO)

    await fireEvent.press(screen.getByRole('button', { name: 'Remover horário de segunda-feira, das 09:00 às 12:00' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

    expect(removerMock).toHaveBeenCalledWith('d-1')
    expect(await screen.findByText(VAZIO)).toBeOnTheScreen()
    expect(screen.queryByTestId('lista-horarios')).not.toBeOnTheScreen()
  })

  it('mantém o horário na lista quando a remoção falha', async () => {
    responder()
    removerMock.mockRejectedValue(new Error('falhou'))
    await abrir()
    await screen.findByText(APOIO)

    await fireEvent.press(screen.getByRole('button', { name: 'Remover horário de segunda-feira, das 09:00 às 12:00' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

    expect(await screen.findByText('Não foi possível remover o horário.')).toBeOnTheScreen()
    expect(within(screen.getByTestId('lista-horarios')).getByText('09:00 às 12:00')).toBeOnTheScreen()
  })
})
