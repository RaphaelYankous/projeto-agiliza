import { router } from 'expo-router'
import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library'
import { Text } from 'react-native'
import PremiosDoEstabelecimento from '@/app/(logado)/cliente/fidelidade/[id]'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { LayoutTabs } from '@/navigation/LayoutTabs'
import type { Aba } from '@/navigation/tabs'
import { listarMeusPontos, listarPremiosDoEstabelecimento, type PontosNoEstabelecimento } from '@/services/fidelidadeService'
import { FidelidadeCliente } from './FidelidadeCliente'

jest.mock('@/services/fidelidadeService', () => ({
  listarMeusPontos: jest.fn(),
  listarPremiosDoEstabelecimento: jest.fn(),
}))

const listarMeusPontosMock = jest.mocked(listarMeusPontos)

const ERRO_CARGA = 'Não foi possível carregar seus pontos. Verifique sua conexão e tente novamente.'

const PONTOS: PontosNoEstabelecimento[] = [
  { id: 'est-1', nome: 'Barbearia Agiliza', foto: 'data:image/png;base64,AAA', fidelidade: true, pontos: 320 },
  { id: 'est-2', nome: 'Salão Aurora', foto: null, fidelidade: false, pontos: 80 },
  { id: 'est-3', nome: 'Espaço Zen', foto: null, fidelidade: true, pontos: 0 },
]

const ABAS: Aba[] = [
  { rota: 'fidelidade', rotulo: 'Fidelidade', icone: 'presente', habilitada: true },
  { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
]

async function abrir() {
  return renderRouter(
    {
      'cliente/_layout': LayoutStacks,
      'cliente/(tabs)/_layout': () => <LayoutTabs abas={ABAS} />,
      'cliente/(tabs)/fidelidade': FidelidadeCliente,
      'cliente/(tabs)/perfil': () => <Text>Tela do perfil</Text>,
      'cliente/fidelidade/[id]': PremiosDoEstabelecimento,
    },
    { initialUrl: '/cliente/fidelidade' },
  )
}

async function abrirCarregado() {
  const rotas = await abrir()
  await screen.findByText('Barbearia Agiliza')
  return rotas
}

function card(nome: string) {
  return screen.getByRole('button', { name: new RegExp(`^${nome}, `) })
}

function aba(rotulo: string) {
  return screen.getByLabelText(new RegExp(`^${rotulo}, tab, `))
}

async function puxarParaAtualizar(testID = 'lista-pontos') {
  const lista = screen.getByTestId(testID)
  await act(async () => {
    lista.props.refreshControl.props.onRefresh()
  })
}

async function trocarDeAbaEVoltar() {
  await fireEvent.press(aba('Perfil'))
  await screen.findByText('Tela do perfil')
  await fireEvent.press(aba('Fidelidade'))
}

function tituloDaPilha() {
  const cabecalhos = screen.container.queryAll((elemento) => elemento.type === 'RNSScreenStackHeaderConfig')
  return cabecalhos.at(-1)?.props.title
}

describe('FidelidadeCliente', () => {
  beforeEach(() => {
    listarMeusPontosMock.mockReset()
    jest.mocked(listarPremiosDoEstabelecimento).mockReset().mockResolvedValue([])
  })

  it('mostra só o indicador de carregamento enquanto a primeira carga não termina', async () => {
    listarMeusPontosMock.mockReturnValue(new Promise(() => {}))

    await abrir()

    expect(screen.getByLabelText('Carregando pontos')).toBeOnTheScreen()
    expect(screen.queryByText('Nenhum ponto ainda')).not.toBeOnTheScreen()
  })

  it('mostra um card por estabelecimento com foto, nome e saldo, inclusive 0 pts', async () => {
    listarMeusPontosMock.mockResolvedValue(PONTOS)

    await abrirCarregado()

    expect(within(card('Barbearia Agiliza')).getByText('320 pts')).toBeOnTheScreen()
    expect(within(card('Salão Aurora')).getByText('80 pts')).toBeOnTheScreen()
    expect(within(card('Espaço Zen')).getByText('0 pts')).toBeOnTheScreen()
    expect(within(card('Barbearia Agiliza')).queryByTestId('estabelecimento-sem-foto')).not.toBeOnTheScreen()
    expect(within(card('Espaço Zen')).getByTestId('estabelecimento-sem-foto')).toBeOnTheScreen()
    expect(
      screen.getByText('Seus pontos em cada estabelecimento. Eles valem só nos prêmios do lugar onde foram ganhos.'),
    ).toBeOnTheScreen()
    expect(screen.getByText('Toque num estabelecimento para ver os prêmios dele.')).toBeOnTheScreen()
  })

  it('não mostra total geral de pontos', async () => {
    listarMeusPontosMock.mockResolvedValue(PONTOS)

    await abrirCarregado()

    expect(screen.getAllByText(/\d+ pts/).map((elemento) => elemento.props.children)).toEqual([
      '320 pts',
      '80 pts',
      '0 pts',
    ])
    expect(screen.queryByText(/total/i)).not.toBeOnTheScreen()
  })

  it('mostra o selo Programa pausado só no estabelecimento com a fidelidade desligada', async () => {
    listarMeusPontosMock.mockResolvedValue(PONTOS)

    await abrirCarregado()

    expect(screen.getAllByText('Programa pausado')).toHaveLength(1)
    expect(within(card('Salão Aurora')).getByText('Programa pausado')).toBeOnTheScreen()
    expect(card('Salão Aurora')).toHaveAccessibleName('Salão Aurora, 80 pts, Programa pausado')
  })

  it('abre os prêmios do estabelecimento em pilha com o nome no cabeçalho e volta para a lista', async () => {
    listarMeusPontosMock.mockResolvedValue(PONTOS)
    await abrirCarregado()

    await fireEvent.press(card('Salão Aurora'))

    expect(await screen.findByText('Seu saldo aqui')).toBeOnTheScreen()
    expect(screen).toHavePathname('/cliente/fidelidade/est-2')
    expect(screen).toHaveSearchParams({ id: 'est-2', nome: 'Salão Aurora' })
    expect(tituloDaPilha()).toBe('Salão Aurora')

    await act(async () => router.back())

    expect(screen).toHavePathname('/cliente/fidelidade')
    expect(await screen.findByText('Barbearia Agiliza')).toBeOnTheScreen()
  })

  it('recarrega os saldos ao puxar a lista', async () => {
    listarMeusPontosMock.mockResolvedValue(PONTOS)
    await abrirCarregado()
    listarMeusPontosMock.mockResolvedValue([{ ...PONTOS[0], pontos: 400 }])

    await puxarParaAtualizar()

    expect(await screen.findByText('400 pts')).toBeOnTheScreen()
    expect(screen.queryByText('Salão Aurora')).not.toBeOnTheScreen()
  })

  it('mostra o estado vazio sem vínculos', async () => {
    listarMeusPontosMock.mockResolvedValue([])

    await abrir()

    expect(await screen.findByText('Nenhum ponto ainda')).toBeOnTheScreen()
    expect(
      screen.getByText(
        'Seus pontos aparecem aqui depois do primeiro atendimento concluído num estabelecimento com programa de fidelidade.',
      ),
    ).toBeOnTheScreen()
    expect(screen.queryByText('Toque num estabelecimento para ver os prêmios dele.')).not.toBeOnTheScreen()
  })

  it('mostra o erro no lugar da lista quando a primeira carga falha e deixa tentar de novo puxando', async () => {
    listarMeusPontosMock.mockRejectedValue(new Error('falhou'))
    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.queryByTestId('lista-pontos')).not.toBeOnTheScreen()
    listarMeusPontosMock.mockResolvedValue(PONTOS)

    await puxarParaAtualizar('erro-pontos')

    expect(await screen.findByText('Barbearia Agiliza')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('tenta de novo pelo botão quando a primeira carga falha', async () => {
    listarMeusPontosMock.mockRejectedValue(new Error('falhou'))
    await abrir()
    await screen.findByRole('alert')
    listarMeusPontosMock.mockResolvedValue(PONTOS)

    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Barbearia Agiliza')).toBeOnTheScreen()
  })

  it('mantém os cards e mostra o erro acima quando uma recarga falha', async () => {
    listarMeusPontosMock.mockResolvedValue(PONTOS)
    await abrirCarregado()
    listarMeusPontosMock.mockRejectedValue(new Error('falhou'))

    await puxarParaAtualizar()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.getByText('Barbearia Agiliza')).toBeOnTheScreen()
    listarMeusPontosMock.mockResolvedValue(PONTOS)

    await puxarParaAtualizar()

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('recarrega ao voltar para a aba e mostra o saldo atualizado', async () => {
    listarMeusPontosMock.mockResolvedValue(PONTOS)
    await abrirCarregado()
    listarMeusPontosMock.mockResolvedValue([{ ...PONTOS[0], pontos: 120 }])

    await trocarDeAbaEVoltar()

    expect(await screen.findByText('120 pts')).toBeOnTheScreen()
    expect(listarMeusPontosMock).toHaveBeenCalledTimes(2)
  })

  it('tira o erro da recarga ao trocar de aba e voltar', async () => {
    listarMeusPontosMock.mockResolvedValue(PONTOS)
    await abrirCarregado()
    listarMeusPontosMock.mockRejectedValue(new Error('falhou'))
    await puxarParaAtualizar()
    await screen.findByRole('alert')
    listarMeusPontosMock.mockReturnValue(new Promise(() => {}))

    await trocarDeAbaEVoltar()

    expect(within(screen.getByTestId('lista-pontos')).queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('ignora a resposta de uma carga mais antiga', async () => {
    listarMeusPontosMock.mockResolvedValue(PONTOS)
    await abrirCarregado()
    let responderAntiga: (valor: PontosNoEstabelecimento[]) => void = () => {}
    listarMeusPontosMock.mockReturnValueOnce(new Promise((resolver) => (responderAntiga = resolver)))
    await puxarParaAtualizar()
    listarMeusPontosMock.mockResolvedValueOnce([{ ...PONTOS[0], pontos: 500 }])
    await puxarParaAtualizar()
    await screen.findByText('500 pts')

    await act(async () => responderAntiga([{ ...PONTOS[0], pontos: 10 }]))

    expect(screen.getByText('500 pts')).toBeOnTheScreen()
    expect(screen.queryByText('10 pts')).not.toBeOnTheScreen()
  })
})
