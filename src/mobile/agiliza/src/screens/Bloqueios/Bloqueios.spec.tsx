import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library'
import { Text } from 'react-native'
import BloqueiosRota from '@/app/(logado)/profissional/(tabs)/bloqueios'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { LayoutTabs } from '@/navigation/LayoutTabs'
import type { Aba } from '@/navigation/tabs'
import { api } from '@/services/api'
import {
  criarBloqueio,
  listarBloqueios,
  removerBloqueio,
  type Bloqueio,
} from '@/services/bloqueiosService'
import { respondendo } from '@/testes/api'
import { dataDeHoje } from '@/utils/datas'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/components/CampoHora/CampoHora', () => jest.requireActual('@/testes/CampoHoraFalso'))
jest.mock('@/components/CampoData/CampoData', () => jest.requireActual('@/testes/CampoDataFalso'))

jest.mock('@/services/bloqueiosService', () => {
  const real = jest.requireActual('@/services/bloqueiosService')
  return {
    ...real,
    listarBloqueios: jest.fn(),
    criarBloqueio: jest.fn(),
    removerBloqueio: jest.fn(),
  }
})

const listarMock = jest.mocked(listarBloqueios)
const criarMock = jest.mocked(criarBloqueio)
const removerMock = jest.mocked(removerBloqueio)

const ALMOCO: Bloqueio = {
  id: 'b-1',
  data: '2030-10-21',
  horaInicio: '11:30',
  horaFim: '12:30',
  motivo: 'Almoço',
}
const FOLGA: Bloqueio = { id: 'b-2', data: '2030-10-20', horaInicio: null, horaFim: null, motivo: 'Folga' }
const ERRO_CARGA = 'Não foi possível carregar os bloqueios.'
const SUCESSO = 'Bloqueio registrado. Ele também aparece na agenda do dia.'

const ABAS: Aba[] = [
  { rota: 'bloqueios', rotulo: 'Bloqueios', icone: 'calendario-bloqueado', habilitada: true },
  { rota: 'horarios', rotulo: 'Disponibilidade', icone: 'relogio', habilitada: true },
]

function responder(bloqueios: Bloqueio[] = [ALMOCO]) {
  listarMock.mockResolvedValue(bloqueios)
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
      'profissional/(tabs)/bloqueios': BloqueiosRota,
      'profissional/(tabs)/horarios': () => <Text>Tela de horários</Text>,
    },
    { initialUrl: '/profissional/bloqueios' },
  )
}

async function abrirCarregado() {
  await abrir()
  await screen.findByText('Novo bloqueio / folga')
}

function aba(rotulo: string) {
  return screen.getByLabelText(new RegExp(`^${rotulo}, tab, `))
}

async function puxar(testID: string) {
  const rolagem = screen.getByTestId(testID)
  await act(async () => {
    rolagem.props.refreshControl.props.onRefresh()
  })
}

describe('Bloqueios', () => {
  beforeEach(() => {
    listarMock.mockReset()
    criarMock.mockReset()
    removerMock.mockReset()
  })

  it('mostra só o indicador enquanto a primeira carga não termina', async () => {
    listarMock.mockReturnValue(new Promise(() => undefined))

    await abrir()

    expect(screen.getByLabelText('Carregando bloqueios')).toBeOnTheScreen()
    expect(screen.queryByText('Novo bloqueio / folga')).not.toBeOnTheScreen()
  })

  it('busca os bloqueios e mostra o formulário com a data de hoje', async () => {
    responder([ALMOCO, FOLGA])

    await abrirCarregado()

    expect(listarMock).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText('Data')).toHaveDisplayValue(dataDeHoje())
    expect(screen.getByLabelText('De')).toHaveDisplayValue('09:00')
    expect(screen.getByLabelText('Até')).toHaveDisplayValue('10:00')
    expect(screen.getByRole('switch', { name: 'Dia inteiro' })).toHaveProp('value', false)
  })

  it('lista os bloqueios em ordem, do dia mais recente para o mais antigo', async () => {
    responder([FOLGA, ALMOCO])

    await abrirCarregado()

    const itens = within(screen.getByTestId('lista-bloqueios')).getAllByText(/·/)
    expect(itens[0]).toHaveTextContent('21/10 · 11:30 às 12:30 · Almoço')
    expect(itens[1]).toHaveTextContent('20/10 · Dia inteiro · Folga')
  })

  it('avisa quando ainda não há bloqueios', async () => {
    responder([])

    await abrir()

    expect(await screen.findByText('Nenhum bloqueio registrado.')).toBeOnTheScreen()
  })

  it('esconde os horários e envia só a data e o motivo no dia inteiro', async () => {
    responder([])
    criarMock.mockResolvedValue({ id: 'b-9', data: dataDeHoje(), horaInicio: null, horaFim: null, motivo: 'Folga' })
    await abrirCarregado()

    await fireEvent(screen.getByRole('switch', { name: 'Dia inteiro' }), 'valueChange', true)
    expect(screen.queryByLabelText('De')).not.toBeOnTheScreen()
    expect(screen.queryByLabelText('Até')).not.toBeOnTheScreen()
    await fireEvent.changeText(screen.getByLabelText('Motivo'), '  Folga  ')
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar bloqueio' }))

    expect(criarMock).toHaveBeenCalledWith({ data: dataDeHoje(), motivo: 'Folga' })
    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
  })

  it('salva o bloqueio com data, horário e motivo, limpa o motivo e o põe na lista', async () => {
    responder([])
    criarMock.mockResolvedValue({
      id: 'b-9',
      data: '2030-10-21',
      horaInicio: '14:00',
      horaFim: '16:00',
      motivo: 'Consulta',
    })
    await abrirCarregado()

    await fireEvent.changeText(screen.getByLabelText('Data'), '2030-10-21')
    await fireEvent.changeText(screen.getByLabelText('De'), '14:00')
    await fireEvent.changeText(screen.getByLabelText('Até'), '16:00')
    await fireEvent.changeText(screen.getByLabelText('Motivo'), '  Consulta  ')
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar bloqueio' }))

    expect(criarMock).toHaveBeenCalledWith({
      data: '2030-10-21',
      horaInicio: '14:00',
      horaFim: '16:00',
      motivo: 'Consulta',
    })
    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
    expect(screen.getByLabelText('Motivo')).toHaveDisplayValue('')
    expect(screen.getByText('21/10 · 14:00 às 16:00 · Consulta')).toBeOnTheScreen()
  })

  it('não envia quando o horário final não é posterior ao inicial', async () => {
    responder([])
    await abrirCarregado()

    await fireEvent.changeText(screen.getByLabelText('De'), '12:00')
    await fireEvent.changeText(screen.getByLabelText('Até'), '11:00')
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar bloqueio' }))

    expect(await screen.findByText('O horário final precisa ser posterior ao inicial.')).toBeOnTheScreen()
    expect(criarMock).not.toHaveBeenCalled()
  })

  it('mostra a mensagem da API quando o período já está ocupado', async () => {
    responder([])
    criarMock.mockRejectedValue(await erroDaApi(409, { message: 'Este horário já está ocupado ou bloqueado.' }))
    await abrirCarregado()

    await fireEvent.press(screen.getByRole('button', { name: 'Salvar bloqueio' }))

    expect(
      await within(screen.getByTestId('alerta-bloqueio')).findByText('Este horário já está ocupado ou bloqueado.'),
    ).toBeOnTheScreen()
  })

  it('remove o bloqueio depois da confirmação e o tira da lista', async () => {
    responder([ALMOCO])
    removerMock.mockResolvedValue()
    await abrirCarregado()

    await fireEvent.press(
      screen.getByRole('button', { name: 'Remover bloqueio de 21/10/2030, 11:30 às 12:30' }),
    )
    expect(screen.getByText('Remover bloqueio?')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

    expect(removerMock).toHaveBeenCalledWith('b-1')
    expect(await screen.findByText('Bloqueio removido.')).toBeOnTheScreen()
    expect(await screen.findByText('Nenhum bloqueio registrado.')).toBeOnTheScreen()
  })

  it('não dispara dois DELETE em confirmações simultâneas antes da próxima renderização', async () => {
    responder([ALMOCO])
    let concluir!: () => void
    removerMock.mockImplementation(() => new Promise<void>((resolve) => { concluir = resolve }))
    await abrirCarregado()
    await fireEvent.press(
      screen.getByRole('button', { name: 'Remover bloqueio de 21/10/2030, 11:30 às 12:30' }),
    )
    const confirmar = screen.getByRole('button', { name: 'Remover' })
    await act(async () => {
      confirmar.props.onClick({ nativeEvent: {} })
      confirmar.props.onClick({ nativeEvent: {} })
    })
    expect(removerMock).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Removendo…' })).toBeDisabled()
    await act(async () => concluir())
    expect(await screen.findByText('Bloqueio removido.')).toBeOnTheScreen()
  })

  it('não impõe restrição a datas passadas que não existe na API', async () => {
    responder([])
    criarMock.mockResolvedValue({ ...ALMOCO, data: '2000-01-01' })
    await abrirCarregado()
    await fireEvent.changeText(screen.getByLabelText('Data'), '2000-01-01')
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar bloqueio' }))
    expect(criarMock).toHaveBeenCalledWith({ data: '2000-01-01', horaInicio: '09:00', horaFim: '10:00' })
    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
  })

  it('mantém o bloqueio e mostra a mensagem da API quando a remoção falha', async () => {
    responder([ALMOCO])
    removerMock.mockRejectedValue(await erroDaApi(404, { message: 'Bloqueio não encontrado.' }))
    await abrirCarregado()

    await fireEvent.press(
      screen.getByRole('button', { name: 'Remover bloqueio de 21/10/2030, 11:30 às 12:30' }),
    )
    await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

    expect(
      await within(screen.getByTestId('alerta-bloqueio')).findByText('Bloqueio não encontrado.'),
    ).toBeOnTheScreen()
    expect(screen.getByText('21/10 · 11:30 às 12:30 · Almoço')).toBeOnTheScreen()
  })

  it('mostra só o erro de carga quando a primeira carga falha e tenta de novo ao puxar', async () => {
    listarMock.mockRejectedValue(new Error('falhou'))

    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.queryByText('Novo bloqueio / folga')).not.toBeOnTheScreen()

    responder([ALMOCO])
    await puxar('erro-bloqueios')

    expect(await screen.findByText('Novo bloqueio / folga')).toBeOnTheScreen()
    expect(screen.queryByText(ERRO_CARGA)).not.toBeOnTheScreen()
  })

  it('mantém o formulário e a lista com o alerta quando uma recarga falha', async () => {
    responder([ALMOCO])
    await abrirCarregado()
    listarMock.mockRejectedValue(new Error('falhou'))

    await puxar('tela-bloqueios')

    expect(await screen.findByText(ERRO_CARGA)).toBeOnTheScreen()
    expect(screen.getByText('Novo bloqueio / folga')).toBeOnTheScreen()
    expect(screen.getByText('21/10 · 11:30 às 12:30 · Almoço')).toBeOnTheScreen()
  })

  it('recarrega ao voltar para a aba, sem perder o formulário', async () => {
    responder([ALMOCO])
    await abrirCarregado()
    await fireEvent.changeText(screen.getByLabelText('Motivo'), 'Pausa')
    responder([ALMOCO, FOLGA])

    await fireEvent.press(aba('Disponibilidade'))
    await screen.findByText('Tela de horários')
    await fireEvent.press(aba('Bloqueios'))

    expect(await screen.findByText('20/10 · Dia inteiro · Folga')).toBeOnTheScreen()
    expect(screen.getByLabelText('Motivo')).toHaveDisplayValue('Pausa')
    expect(listarMock).toHaveBeenCalledTimes(2)
  })
})
