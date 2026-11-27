import { router, Stack, useLocalSearchParams } from 'expo-router'
import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library'
import { Text } from 'react-native'
import {
  AgendamentoError,
  STATUS_AGENDAMENTO,
  cancelarAgendamento,
  listarMeusAgendamentos,
  type AgendamentoDoCliente,
  type StatusAgendamento,
} from '@/services/agendamentosService'
import { listarMinhasAvaliacoes } from '@/services/avaliacoesService'
import { MeusAgendamentos } from './MeusAgendamentos'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

jest.mock('@/services/agendamentosService', () => {
  const real = jest.requireActual('@/services/agendamentosService')
  return {
    ...real,
    listarMeusAgendamentos: jest.fn(),
    cancelarAgendamento: jest.fn(),
  }
})

jest.mock('@/services/avaliacoesService', () => {
  const real = jest.requireActual('@/services/avaliacoesService')
  return {
    ...real,
    listarMinhasAvaliacoes: jest.fn(),
  }
})

const listarAgendamentosMock = jest.mocked(listarMeusAgendamentos)
const cancelarAgendamentoMock = jest.mocked(cancelarAgendamento)
const listarAvaliacoesMock = jest.mocked(listarMinhasAvaliacoes)

const DIA = 24 * 60 * 60 * 1000

function agendamento(
  id: string,
  estabelecimento: string,
  servico: string,
  status: StatusAgendamento,
  diasAPartirDeHoje: number,
): AgendamentoDoCliente {
  const inicio = new Date(Date.now() + diasAPartirDeHoje * DIA)
  return {
    id,
    status,
    dataHoraInicio: inicio.toISOString(),
    dataHoraFim: new Date(inicio.getTime() + 30 * 60 * 1000).toISOString(),
    clienteId: 'cli-1',
    servico: { id: `srv-${id}`, nome: servico },
    profissional: { id: 'prof-1', nome: 'Carla', sobrenome: 'Mendes' },
    estabelecimento: { id: `est-${id}`, nome: estabelecimento, fotoAtualizadaEm: null },
  }
}

function criarLista(): AgendamentoDoCliente[] {
  return [
    agendamento('a1', 'Studio Sônia Beleza', 'Manicure Spa', STATUS_AGENDAMENTO.PENDENTE, 5),
    agendamento('a2', 'Barbearia Silva', 'Combo Corte + Barba', STATUS_AGENDAMENTO.PENDENTE, 2),
    agendamento('a3', 'Barbearia Silva', 'Sobrancelha', STATUS_AGENDAMENTO.CONCLUIDO, -3),
    agendamento('a4', 'Salão Bella', 'Hidratação', STATUS_AGENDAMENTO.CANCELADO, -1),
    agendamento('a5', 'Studio Luz', 'Luzes', STATUS_AGENDAMENTO.NAO_COMPARECEU, -2),
  ]
}

function TelaAvaliacaoFalsa() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return <Text>Avaliação do agendamento {id}</Text>
}

async function abrir() {
  return renderRouter(
    {
      _layout: () => <Stack />,
      'cliente/(tabs)/agenda': MeusAgendamentos,
      'cliente/agendamentos/[id]/avaliar': TelaAvaliacaoFalsa,
    },
    { initialUrl: '/cliente/agenda' },
  )
}

function servicosExibidos(nomes: string[]): string[] {
  const lista = screen.getByTestId('lista-agendamentos')
  return within(lista)
    .getAllByText(new RegExp(`^(${nomes.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})$`))
    .map((elemento) => String(elemento.props.children))
}

describe('MeusAgendamentos', () => {
  beforeEach(() => {
    listarAgendamentosMock.mockReset().mockResolvedValue(criarLista())
    cancelarAgendamentoMock.mockReset().mockResolvedValue()
    listarAvaliacoesMock.mockReset().mockResolvedValue([])
  })

  it('mostra o indicador enquanto carrega pela primeira vez', async () => {
    listarAgendamentosMock.mockReturnValue(new Promise(() => {}))

    await abrir()

    expect(screen.getByLabelText('Carregando agendamentos')).toBeOnTheScreen()
    expect(screen.queryByRole('radiogroup', { name: 'Filtrar agendamentos' })).not.toBeOnTheScreen()
  })

  it('mostra o aviso de agendamento confirmado ao chegar da escolha de horários', async () => {
    await renderRouter(
      {
        _layout: () => <Stack />,
        'cliente/(tabs)/agenda': MeusAgendamentos,
        'cliente/horarios': () => <Text>Horários</Text>,
      },
      { initialUrl: '/cliente/horarios' },
    )
    await screen.findByText('Horários')

    await act(async () => router.navigate({ pathname: '/cliente/agenda', params: { agendado: '1' } }))

    expect(await screen.findByText('Agendamento confirmado com sucesso.')).toBeOnTheScreen()
    expect(screen).toHaveSearchParams({})
  })

  it('mostra erro na primeira carga e permite tentar novamente', async () => {
    listarAgendamentosMock.mockRejectedValueOnce(new Error('sem rede'))

    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar seus agendamentos. Verifique sua conexão e tente novamente.',
    )

    listarAgendamentosMock.mockResolvedValueOnce(criarLista())
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Combo Corte + Barba')).toBeOnTheScreen()
  })

  it('mostra os próximos agendamentos do mais perto para o mais longe na aba Próximos', async () => {
    await abrir()

    expect(await screen.findByText('Combo Corte + Barba')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: 'Próximos' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Histórico' })).not.toBeChecked()
    expect(servicosExibidos(['Combo Corte + Barba', 'Manicure Spa'])).toEqual([
      'Combo Corte + Barba',
      'Manicure Spa',
    ])
    expect(screen.getAllByText('pendente')).toHaveLength(2)
  })

  it('mostra no Histórico os concluídos, cancelados e não compareceu do mais recente ao mais antigo, sem botão Cancelar', async () => {
    await abrir()
    await screen.findByText('Combo Corte + Barba')

    await fireEvent.press(screen.getByRole('radio', { name: 'Histórico' }))

    expect(screen.getByRole('radio', { name: 'Histórico' })).toBeChecked()
    expect(servicosExibidos(['Hidratação', 'Luzes', 'Sobrancelha'])).toEqual([
      'Hidratação',
      'Luzes',
      'Sobrancelha',
    ])
    expect(screen.getByText('cancelado')).toBeOnTheScreen()
    expect(screen.getByText('não compareceu')).toBeOnTheScreen()
    expect(screen.getByText('concluído')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: /Cancelar agendamento de/ })).not.toBeOnTheScreen()
  })

  it('coloca atendimento pendente já iniciado no Histórico sem botão Cancelar', async () => {
    listarAgendamentosMock.mockResolvedValue([
      agendamento('a6', 'Barbearia Silva', 'Pigmentação', STATUS_AGENDAMENTO.PENDENTE, -0.01),
    ])

    await abrir()

    expect(await screen.findByText('Nenhum agendamento próximo')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('radio', { name: 'Histórico' }))
    expect(screen.getByText('Pigmentação')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: /Cancelar agendamento de/ })).not.toBeOnTheScreen()
  })

  it('mostra estado vazio apropriado em cada aba', async () => {
    listarAgendamentosMock.mockResolvedValue([])

    await abrir()

    expect(await screen.findByText('Nenhum agendamento próximo')).toBeOnTheScreen()
    expect(screen.getByText('Quando você agendar um serviço, ele aparece aqui.')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('radio', { name: 'Histórico' }))

    expect(screen.getByText('Nenhum agendamento no histórico')).toBeOnTheScreen()
    expect(screen.getByText('Atendimentos concluídos e cancelados aparecem aqui.')).toBeOnTheScreen()
  })

  it('cancela o agendamento após confirmação, exibe sucesso e move o item para o Histórico', async () => {
    await abrir()
    await screen.findByText('Combo Corte + Barba')

    await fireEvent.press(
      screen.getByRole('button', { name: 'Cancelar agendamento de Combo Corte + Barba em Barbearia Silva' }),
    )

    expect(screen.getByRole('header', { name: 'Cancelar agendamento?' })).toBeOnTheScreen()
    expect(screen.getByText('O horário volta a ficar livre para outros clientes.')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar agendamento' }))

    expect(cancelarAgendamentoMock).toHaveBeenCalledWith('a2')
    expect(await screen.findByText('Agendamento cancelado com sucesso.')).toBeOnTheScreen()
    expect(screen.queryByRole('header', { name: 'Cancelar agendamento?' })).not.toBeOnTheScreen()
    expect(screen.queryByText('Combo Corte + Barba')).not.toBeOnTheScreen()
    expect(screen.getByText('Manicure Spa')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('radio', { name: 'Histórico' }))

    expect(screen.getByText('Combo Corte + Barba')).toBeOnTheScreen()
    expect(screen.queryByText('Agendamento cancelado com sucesso.')).not.toBeOnTheScreen()
  })

  it('mantém o agendamento ao tocar em "Manter agendamento"', async () => {
    await abrir()
    await screen.findByText('Combo Corte + Barba')

    await fireEvent.press(
      screen.getByRole('button', { name: 'Cancelar agendamento de Combo Corte + Barba em Barbearia Silva' }),
    )
    await fireEvent.press(screen.getByRole('button', { name: 'Manter agendamento' }))

    expect(cancelarAgendamentoMock).not.toHaveBeenCalled()
    expect(screen.queryByRole('header', { name: 'Cancelar agendamento?' })).not.toBeOnTheScreen()
    expect(screen.getByText('Combo Corte + Barba')).toBeOnTheScreen()
  })

  it('mostra o erro da API dentro do painel e mantém o agendamento na lista quando o cancelamento falha', async () => {
    cancelarAgendamentoMock.mockRejectedValue(
      new AgendamentoError('Cancelamento permitido até 2 horas antes.'),
    )

    await abrir()
    await screen.findByText('Combo Corte + Barba')

    await fireEvent.press(
      screen.getByRole('button', { name: 'Cancelar agendamento de Combo Corte + Barba em Barbearia Silva' }),
    )
    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar agendamento' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Cancelamento permitido até 2 horas antes.')
    expect(screen.getByRole('header', { name: 'Cancelar agendamento?' })).toBeOnTheScreen()
    expect(within(screen.getByTestId('lista-agendamentos')).getByText('Combo Corte + Barba')).toBeOnTheScreen()
  })

  it('evita requisições duplicadas em toques repetidos durante o cancelamento', async () => {
    let concluir!: () => void
    cancelarAgendamentoMock.mockReturnValue(
      new Promise<void>((resolve) => {
        concluir = resolve
      }),
    )

    await abrir()
    await screen.findByText('Combo Corte + Barba')

    await fireEvent.press(
      screen.getByRole('button', { name: 'Cancelar agendamento de Combo Corte + Barba em Barbearia Silva' }),
    )

    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar agendamento' }))

    const botaoCancelando = screen.getByRole('button', { name: 'Cancelando…' })
    expect(botaoCancelando).toBeDisabled()
    expect(botaoCancelando).toBeBusy()
    await fireEvent.press(botaoCancelando)

    expect(cancelarAgendamentoMock).toHaveBeenCalledTimes(1)

    await act(async () => {
      concluir()
    })

    expect(await screen.findByText('Agendamento cancelado com sucesso.')).toBeOnTheScreen()
  })

  it('abre a tela de avaliação a partir de atendimento concluído no Histórico e mostra selo quando já avaliado', async () => {
    listarAvaliacoesMock.mockResolvedValue([
      { agendamentoId: 'a3', nota: 5, comentario: 'Excelente', temFoto: false },
    ])
    const rotas = await abrir()
    await screen.findByText('Combo Corte + Barba')

    await fireEvent.press(screen.getByRole('radio', { name: 'Histórico' }))

    const selo = screen.getByRole('button', {
      name: 'Ver avaliação de Sobrancelha com Carla Mendes em Barbearia Silva: nota 5 de 5',
    })
    await fireEvent.press(selo)

    expect(await screen.findByText('Avaliação do agendamento a3')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/agendamentos/a3/avaliar')
  })

  it('abre a tela de avaliação pelo botão Avaliar quando atendimento concluído ainda não foi avaliado', async () => {
    const rotas = await abrir()
    await screen.findByText('Combo Corte + Barba')

    await fireEvent.press(screen.getByRole('radio', { name: 'Histórico' }))

    const botaoAvaliar = screen.getByRole('button', {
      name: 'Avaliar atendimento de Sobrancelha com Carla Mendes em Barbearia Silva',
    })
    await fireEvent.press(botaoAvaliar)

    expect(await screen.findByText('Avaliação do agendamento a3')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/agendamentos/a3/avaliar')
  })

  it('mantém os agendamentos acessíveis mesmo quando a busca de avaliações falha', async () => {
    listarAvaliacoesMock.mockRejectedValue(new Error('erro avaliações'))

    await abrir()
    expect(await screen.findByText('Combo Corte + Barba')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('radio', { name: 'Histórico' }))
    expect(screen.getByText('Sobrancelha')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('recarrega ao puxar a lista para baixo e preserva os dados quando a recarga falha', async () => {
    await abrir()
    await screen.findByText('Combo Corte + Barba')

    listarAgendamentosMock.mockRejectedValueOnce(new Error('falha recarga'))
    const scroll = screen.getByTestId('lista-meus-agendamentos')

    await act(async () => {
      scroll.props.refreshControl.props.onRefresh()
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar seus agendamentos. Verifique sua conexão e tente novamente.',
    )
    expect(screen.getByText('Combo Corte + Barba')).toBeOnTheScreen()

    listarAgendamentosMock.mockResolvedValueOnce(criarLista())
    await act(async () => {
      scroll.props.refreshControl.props.onRefresh()
    })

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })
})
