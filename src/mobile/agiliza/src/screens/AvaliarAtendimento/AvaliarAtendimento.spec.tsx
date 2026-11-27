import { router, Stack } from 'expo-router'
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library'
import { Text } from 'react-native'
import {
  STATUS_AGENDAMENTO,
  listarMeusAgendamentos,
  type AgendamentoDoCliente,
  type StatusAgendamento,
} from '@/services/agendamentosService'
import {
  AvaliacaoError,
  buscarFotoAvaliacao,
  enviarAvaliacao,
  listarMinhasAvaliacoes,
  type AvaliacaoDoCliente,
} from '@/services/avaliacoesService'
import { escolherFoto } from '@/services/fotoAparelho'
import { AvaliarAtendimento } from './AvaliarAtendimento'

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default)
jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

jest.mock('@/services/agendamentosService', () => {
  const real = jest.requireActual('@/services/agendamentosService')
  return { ...real, listarMeusAgendamentos: jest.fn() }
})

jest.mock('@/services/avaliacoesService', () => {
  const real = jest.requireActual('@/services/avaliacoesService')
  return {
    ...real,
    listarMinhasAvaliacoes: jest.fn(),
    enviarAvaliacao: jest.fn(),
    buscarFotoAvaliacao: jest.fn(),
  }
})

jest.mock('@/services/fotoAparelho', () => ({ escolherFoto: jest.fn() }))

const listarAgendamentosMock = jest.mocked(listarMeusAgendamentos)
const listarAvaliacoesMock = jest.mocked(listarMinhasAvaliacoes)
const enviarAvaliacaoMock = jest.mocked(enviarAvaliacao)
const buscarFotoMock = jest.mocked(buscarFotoAvaliacao)
const escolherFotoMock = jest.mocked(escolherFoto)

function criarAgendamento(status: StatusAgendamento = STATUS_AGENDAMENTO.CONCLUIDO): AgendamentoDoCliente {
  return {
    id: 'ag-1',
    status,
    dataHoraInicio: '2026-09-03T15:00:00',
    dataHoraFim: '2026-09-03T16:00:00',
    clienteId: 'cli-1',
    servico: { id: 'srv-1', nome: 'Combo Corte + Barba' },
    profissional: { id: 'prof-1', nome: 'Carla', sobrenome: 'Mendes' },
    estabelecimento: { id: 'est-1', nome: 'Barbearia Silva', fotoAtualizadaEm: null },
  }
}

async function abrir(id = 'ag-1') {
  return renderRouter(
    {
      _layout: () => <Stack />,
      'cliente/agenda': () => <Text>Meus agendamentos</Text>,
      'cliente/agendamentos/[id]/avaliar': AvaliarAtendimento,
    },
    { initialUrl: `/cliente/agendamentos/${id}/avaliar` },
  )
}

async function abrirComHistorico(id = 'ag-1') {
  const rotas = await renderRouter(
    {
      _layout: () => <Stack />,
      'cliente/agenda': () => <Text>Meus agendamentos</Text>,
      'cliente/agendamentos/[id]/avaliar': AvaliarAtendimento,
    },
    { initialUrl: '/cliente/agenda' },
  )
  await act(async () => router.push({ pathname: '/cliente/agendamentos/[id]/avaliar', params: { id } }))
  return rotas
}

function tituloDaPilha() {
  const cabecalhos = screen.container.queryAll((elemento) => elemento.type === 'RNSScreenStackHeaderConfig')
  return cabecalhos.at(-1)?.props.title
}

describe('AvaliarAtendimento', () => {
  beforeEach(() => {
    listarAgendamentosMock.mockReset().mockResolvedValue([criarAgendamento()])
    listarAvaliacoesMock.mockReset().mockResolvedValue([])
    enviarAvaliacaoMock.mockReset().mockResolvedValue()
    buscarFotoMock.mockReset().mockResolvedValue('data:image/jpeg;base64,Zm90bw==')
    escolherFotoMock.mockReset()
  })

  it('mostra o cabeçalho "Avaliar atendimento" e o indicador enquanto carrega', async () => {
    listarAgendamentosMock.mockReturnValue(new Promise(() => {}))

    await abrir()

    expect(tituloDaPilha()).toBe('Avaliar atendimento')
    expect(screen.getByLabelText('Carregando atendimento')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Enviar avaliação' })).not.toBeOnTheScreen()
  })

  it('mostra erro na carga e permite tentar novamente', async () => {
    listarAgendamentosMock.mockRejectedValueOnce(new Error('sem rede'))

    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar o atendimento. Verifique sua conexão e tente novamente.',
    )

    listarAgendamentosMock.mockResolvedValueOnce([criarAgendamento()])
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Barbearia Silva')).toBeOnTheScreen()
  })

  it('informa quando o atendimento não é encontrado', async () => {
    listarAgendamentosMock.mockResolvedValue([])

    await abrir('inexistente')

    expect(await screen.findByRole('alert')).toHaveTextContent('Atendimento não encontrado.')
  })

  it('impede avaliar atendimento que não está concluído', async () => {
    listarAgendamentosMock.mockResolvedValue([criarAgendamento(STATUS_AGENDAMENTO.PENDENTE)])

    await abrir()

    expect(await screen.findByText('Barbearia Silva')).toBeOnTheScreen()
    expect(screen.getByRole('alert')).toHaveTextContent('Só é possível avaliar atendimentos concluídos.')
    expect(screen.queryByRole('button', { name: 'Enviar avaliação' })).not.toBeOnTheScreen()
  })

  it('mostra resumo, estrelas, comentário, anexo "+ foto" e botão fixo na base', async () => {
    await abrir()

    expect(await screen.findByText('Barbearia Silva')).toBeOnTheScreen()
    expect(screen.getByText('Combo Corte + Barba • 03/09/2026')).toBeOnTheScreen()
    expect(screen.getByText('Profissional: Carla Mendes')).toBeOnTheScreen()
    expect(screen.getByText('Como foi seu atendimento?')).toBeOnTheScreen()
    expect(screen.getAllByRole('radio')).toHaveLength(5)
    expect(screen.getByText('Deixe um comentário (opcional)')).toBeOnTheScreen()
    expect(screen.getByPlaceholderText('Conte como foi sua experiência...')).toBeOnTheScreen()
    expect(screen.getByText('0/500')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: '+ foto' })).toBeOnTheScreen()

    const rodape = screen.getByTestId('rodape-formulario')
    expect(rodape).toContainElement(screen.getByRole('button', { name: 'Enviar avaliação' }))
  })

  it('exige escolher uma nota de 1 a 5 antes de enviar e limpa o erro ao escolher', async () => {
    await abrir()
    await screen.findByText('Barbearia Silva')

    await fireEvent.press(screen.getByRole('button', { name: 'Enviar avaliação' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Escolha uma nota de 1 a 5.')
    expect(enviarAvaliacaoMock).not.toHaveBeenCalled()

    await fireEvent.press(screen.getByRole('radio', { name: '4 estrelas' }))

    expect(screen.queryByText('Escolha uma nota de 1 a 5.')).not.toBeOnTheScreen()
  })

  it('envia nota, comentário e foto anexada e volta para a tela anterior', async () => {
    escolherFotoMock.mockResolvedValue({ tipo: 'foto', foto: { uri: 'file:///corte.jpg' } })
    const rotas = await abrirComHistorico()
    await screen.findByText('Barbearia Silva')

    await fireEvent.press(screen.getByRole('radio', { name: '4 estrelas' }))
    await fireEvent.changeText(
      screen.getByLabelText('Deixe um comentário (opcional)'),
      'Ótimo corte!',
    )
    expect(screen.getByText('12/500')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: '+ foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))
    expect(await screen.findByRole('image', { name: 'Prévia da foto anexada' })).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'Enviar avaliação' }))

    expect(enviarAvaliacaoMock).toHaveBeenCalledWith('ag-1', {
      nota: 4,
      comentario: 'Ótimo corte!',
      foto: { uri: 'file:///corte.jpg' },
    })
    expect(await screen.findByText('Meus agendamentos')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/agenda')
  })

  it('mostra confirmação na própria tela quando enviada sem histórico para voltar', async () => {
    await abrir()
    await screen.findByText('Barbearia Silva')

    await fireEvent.press(screen.getByRole('radio', { name: '5 estrelas' }))
    await fireEvent.changeText(
      screen.getByLabelText('Deixe um comentário (opcional)'),
      'Atendimento impecável.',
    )
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar avaliação' }))

    expect(await screen.findByText('Avaliação enviada. Obrigado!')).toBeOnTheScreen()
    expect(screen.getByRole('image', { name: 'Sua nota: 5 de 5 estrelas' })).toBeOnTheScreen()
    expect(screen.getByText('Atendimento impecável.')).toBeOnTheScreen()
  })

  it('desabilita controles e mostra "Enviando…" durante o envio', async () => {
    enviarAvaliacaoMock.mockReturnValue(new Promise(() => {}))
    await abrir()
    await screen.findByText('Barbearia Silva')

    await fireEvent.press(screen.getByRole('radio', { name: '5 estrelas' }))
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Enviar avaliação' }))
    })

    const botao = screen.getByRole('button', { name: 'Enviando…' })
    expect(botao).toBeDisabled()
    expect(botao).toBeBusy()
    expect(screen.getByLabelText('Deixe um comentário (opcional)')).toBeDisabled()
    expect(screen.getByRole('button', { name: '+ foto' })).toBeDisabled()
  })

  it('mostra aviso de já avaliado quando o servidor responde conflito (409)', async () => {
    enviarAvaliacaoMock.mockRejectedValue(new AvaliacaoError('Este atendimento já foi avaliado.', true))
    await abrir()
    await screen.findByText('Barbearia Silva')

    await fireEvent.press(screen.getByRole('radio', { name: '4 estrelas' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar avaliação' }))

    expect(await screen.findByText('Este atendimento já foi avaliado')).toBeOnTheScreen()
    expect(screen.getByText('Obrigado pelo seu feedback! Não é possível avaliar de novo.')).toBeOnTheScreen()
  })

  it('mostra erro de foto embaixo do anexo, remove a foto e mantém nota e comentário', async () => {
    escolherFotoMock.mockResolvedValue({ tipo: 'foto', foto: { uri: 'file:///grande.jpg' } })
    enviarAvaliacaoMock.mockRejectedValue(
      new AvaliacaoError('A foto deve ter no máximo 2 MB.', false, 'foto'),
    )
    await abrir()
    await screen.findByText('Barbearia Silva')

    await fireEvent.press(screen.getByRole('radio', { name: '4 estrelas' }))
    await fireEvent.changeText(
      screen.getByLabelText('Deixe um comentário (opcional)'),
      'Gostei muito',
    )
    await fireEvent.press(screen.getByRole('button', { name: '+ foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))
    await screen.findByRole('image', { name: 'Prévia da foto anexada' })

    await fireEvent.press(screen.getByRole('button', { name: 'Enviar avaliação' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('A foto deve ter no máximo 2 MB.')
    expect(screen.getByRole('button', { name: '+ foto' })).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: '4 estrelas' })).toBeChecked()
    expect(screen.getByLabelText('Deixe um comentário (opcional)')).toHaveDisplayValue('Gostei muito')
  })

  it('mostra erro de envio no alerta preservando os dados preenchidos', async () => {
    enviarAvaliacaoMock.mockRejectedValue(
      new AvaliacaoError('Não foi possível enviar a avaliação. Verifique sua conexão e tente novamente.'),
    )
    await abrir()
    await screen.findByText('Barbearia Silva')

    await fireEvent.press(screen.getByRole('radio', { name: '3 estrelas' }))
    await fireEvent.changeText(screen.getByLabelText('Deixe um comentário (opcional)'), 'Bom')
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar avaliação' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível enviar a avaliação. Verifique sua conexão e tente novamente.',
    )
    expect(screen.getByRole('radio', { name: '3 estrelas' })).toBeChecked()
    expect(screen.getByLabelText('Deixe um comentário (opcional)')).toHaveDisplayValue('Bom')
  })

  it('exibe nota, comentário e foto quando o atendimento já foi avaliado anteriormente', async () => {
    const avaliacaoExistente: AvaliacaoDoCliente = {
      agendamentoId: 'ag-1',
      nota: 5,
      comentario: 'Excelente profissional!',
      temFoto: true,
    }
    listarAvaliacoesMock.mockResolvedValue([avaliacaoExistente])

    await abrir()

    expect(await screen.findByText('Este atendimento já foi avaliado')).toBeOnTheScreen()
    expect(screen.getByText('Barbearia Silva')).toBeOnTheScreen()
    expect(screen.getByText('Profissional: Carla Mendes')).toBeOnTheScreen()
    expect(screen.getByRole('image', { name: 'Sua nota: 5 de 5 estrelas' })).toBeOnTheScreen()
    expect(screen.getByText('Excelente profissional!')).toBeOnTheScreen()
    expect(await screen.findByRole('image', { name: 'Foto que você enviou na avaliação' })).toHaveProp(
      'source',
      [{ uri: 'data:image/jpeg;base64,Zm90bw==' }],
    )
    expect(buscarFotoMock).toHaveBeenCalledWith('ag-1')
  })
})
