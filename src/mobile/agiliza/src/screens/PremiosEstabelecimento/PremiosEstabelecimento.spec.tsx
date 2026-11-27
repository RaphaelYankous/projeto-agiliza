import { Stack } from 'expo-router'
import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library'
import PremiosDoEstabelecimento from '@/app/(logado)/cliente/fidelidade/[id]'
import {
  listarMeusPontos,
  listarPremiosDoEstabelecimento,
  type PontosNoEstabelecimento,
} from '@/services/fidelidadeService'
import type { Premio } from '@/services/premiosService'

jest.mock('@/services/fidelidadeService', () => ({
  listarMeusPontos: jest.fn(),
  listarPremiosDoEstabelecimento: jest.fn(),
}))

const listarMeusPontosMock = jest.mocked(listarMeusPontos)
const listarPremiosMock = jest.mocked(listarPremiosDoEstabelecimento)

const ERRO_CARGA = 'Não foi possível carregar os prêmios. Verifique sua conexão e tente novamente.'

const PONTOS: PontosNoEstabelecimento[] = [
  { id: 'est-1', nome: 'Barbearia Agiliza', foto: null, fidelidade: true, pontos: 320 },
  { id: 'est-2', nome: 'Salão Aurora', foto: null, fidelidade: false, pontos: 80 },
]

const PREMIOS: Premio[] = [
  { id: 'p-1', desconto: 30, pontosNecessarios: 150, servico: { id: 'srv-1', nome: 'Corte Clássico' } },
  { id: 'p-2', desconto: 50, pontosNecessarios: 320, servico: { id: 'srv-2', nome: 'Barba completa' } },
  { id: 'p-3', desconto: 100, pontosNecessarios: 400, servico: { id: 'srv-1', nome: 'Corte Clássico' } },
]

const PAUSADO = 'O programa de fidelidade está pausado.'

function responder(pontos = PONTOS, premios: Premio[] | null = PREMIOS) {
  listarMeusPontosMock.mockResolvedValue(pontos)
  listarPremiosMock.mockResolvedValue(premios)
}

async function abrir(url = '/cliente/fidelidade/est-1?nome=Barbearia%20Agiliza') {
  return renderRouter(
    {
      _layout: () => <Stack />,
      'cliente/fidelidade/[id]': PremiosDoEstabelecimento,
    },
    { initialUrl: url },
  )
}

async function abrirCarregado(url?: string) {
  await abrir(url)
  await screen.findByText('Seu saldo aqui')
}

function cartaoDoSaldo() {
  return screen.getByTestId('cartao-saldo')
}

function cardDoPremio(desconto: string, servico: string) {
  const textos = screen.getAllByText(desconto)
  const alvo = textos.find((texto) => within(texto.parent!.parent!).queryByText(servico))
  return alvo!.parent!.parent!
}

async function puxarParaAtualizar(testID = 'lista-premios-cliente') {
  const lista = screen.getByTestId(testID)
  await act(async () => {
    lista.props.refreshControl.props.onRefresh()
  })
}

function tituloDaPilha() {
  const cabecalhos = screen.container.queryAll((elemento) => elemento.type === 'RNSScreenStackHeaderConfig')
  return cabecalhos.at(-1)?.props.title
}

describe('PremiosEstabelecimento', () => {
  beforeEach(() => {
    listarMeusPontosMock.mockReset()
    listarPremiosMock.mockReset()
  })

  it('mostra só o indicador de carregamento enquanto a primeira carga não termina', async () => {
    listarMeusPontosMock.mockReturnValue(new Promise(() => {}))
    listarPremiosMock.mockReturnValue(new Promise(() => {}))

    await abrir()

    expect(screen.getByLabelText('Carregando prêmios')).toBeOnTheScreen()
    expect(screen.queryByText('Seu saldo aqui')).not.toBeOnTheScreen()
  })

  it('mostra no topo o saldo do estabelecimento aberto, com o nome no cabeçalho', async () => {
    responder()

    await abrirCarregado()

    expect(within(cartaoDoSaldo()).getByText('320 pts')).toBeOnTheScreen()
    expect(within(cartaoDoSaldo()).getByText('Pontos disponíveis para resgate')).toBeOnTheScreen()
    expect(within(cartaoDoSaldo()).queryByText('80 pts')).not.toBeOnTheScreen()
    expect(listarPremiosMock).toHaveBeenCalledWith('est-1')
    expect(tituloDaPilha()).toBe('Barbearia Agiliza')
  })

  it('usa o nome do estabelecimento no cabeçalho quando o link não traz o nome', async () => {
    responder()

    await abrirCarregado('/cliente/fidelidade/est-1')

    expect(tituloDaPilha()).toBe('Barbearia Agiliza')
  })

  it('mostra 0 pts quando o cliente ainda não tem saldo no estabelecimento', async () => {
    responder([], PREMIOS)

    await abrirCarregado('/cliente/fidelidade/est-9?nome=Novo')

    expect(within(cartaoDoSaldo()).getByText('0 pts')).toBeOnTheScreen()
  })

  it('mostra cada prêmio com serviço, desconto e pontos, na ordem da API, e a contagem', async () => {
    responder()

    await abrirCarregado()

    expect(screen.getByRole('header', { name: 'Prêmios' })).toBeOnTheScreen()
    expect(screen.getByText('3 prêmios')).toBeOnTheScreen()
    expect(screen.getAllByText(/de desconto$/).map((texto) => texto.props.children)).toEqual([
      '30% de desconto',
      '50% de desconto',
      '100% de desconto',
    ])
    expect(within(cardDoPremio('30% de desconto', 'Corte Clássico')).getByText('150 pts')).toBeOnTheScreen()
    expect(within(cardDoPremio('50% de desconto', 'Barba completa')).getByText('320 pts')).toBeOnTheScreen()
  })

  it('mostra Resgatar nos prêmios que o saldo cobre, inclusive com o saldo igual', async () => {
    responder()

    await abrirCarregado()

    expect(within(cardDoPremio('30% de desconto', 'Corte Clássico')).getByRole('button', { name: 'Resgatar' })).toBeOnTheScreen()
    expect(within(cardDoPremio('50% de desconto', 'Barba completa')).getByRole('button', { name: 'Resgatar' })).toBeOnTheScreen()
    expect(screen.getAllByRole('button', { name: 'Resgatar' })).toHaveLength(2)
  })

  it('esmaece os prêmios que o saldo não cobre, com Faltam X pts e sem nada que responda ao toque', async () => {
    responder()

    await abrirCarregado()

    const card = cardDoPremio('100% de desconto', 'Corte Clássico')
    expect(card).toHaveProp('testID', 'premio-esmaecido')
    expect(within(card).getByText('Faltam 80 pts')).toBeOnTheScreen()
    expect(within(card).queryByRole('button')).not.toBeOnTheScreen()
    expect(screen.getAllByTestId('premio-esmaecido')).toHaveLength(1)
  })

  it('atualiza saldo e prêmios ao puxar a tela', async () => {
    responder()
    await abrirCarregado()
    responder([{ ...PONTOS[0], pontos: 100 }], PREMIOS)

    await puxarParaAtualizar()

    expect(await within(cartaoDoSaldo()).findByText('100 pts')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Resgatar' })).not.toBeOnTheScreen()
    expect(screen.getByText('Faltam 50 pts')).toBeOnTheScreen()
    expect(listarMeusPontosMock).toHaveBeenCalledTimes(2)
    expect(listarPremiosMock).toHaveBeenCalledTimes(2)
  })

  it('mostra o programa pausado quando ele é desligado e a tela é puxada', async () => {
    responder()
    await abrirCarregado()
    responder([{ ...PONTOS[0], fidelidade: false }], null)

    await puxarParaAtualizar()

    expect(await screen.findByText(PAUSADO)).toBeOnTheScreen()
    expect(screen.queryByText('30% de desconto')).not.toBeOnTheScreen()
  })

  it('mostra o saldo em cinza com o selo e o aviso, sem prêmios, com a fidelidade desligada', async () => {
    responder(PONTOS, null)

    await abrirCarregado('/cliente/fidelidade/est-2?nome=Sal%C3%A3o%20Aurora')

    expect(within(cartaoDoSaldo()).getByText('80 pts')).toBeOnTheScreen()
    expect(within(cartaoDoSaldo()).getByText('Programa pausado')).toBeOnTheScreen()
    expect(cartaoDoSaldo()).not.toHaveStyle({ backgroundColor: '#d69c48' })
    expect(screen.getByRole('summary')).toHaveTextContent(
      'O programa de fidelidade está pausado. Seus 80 pts continuam guardados, e os prêmios voltam a aparecer quando o estabelecimento reativar o programa.',
    )
    expect(screen.queryByText(/de desconto$/)).not.toBeOnTheScreen()
    expect(screen.queryByText('Nenhum prêmio disponível')).not.toBeOnTheScreen()
    expect(screen.queryByRole('header', { name: 'Prêmios' })).not.toBeOnTheScreen()
  })

  it('mostra o programa pausado, sem erro, quando os prêmios respondem 404 com a lista ainda ativa', async () => {
    responder(PONTOS, null)

    await abrirCarregado()

    expect(screen.getByText(PAUSADO)).toBeOnTheScreen()
    expect(within(cartaoDoSaldo()).getByText('Programa pausado')).toBeOnTheScreen()
    expect(screen.queryByText(ERRO_CARGA)).not.toBeOnTheScreen()
  })

  it('mostra o estado vazio quando o programa está ativo e não há prêmios', async () => {
    responder(PONTOS, [])

    await abrirCarregado()

    expect(within(cartaoDoSaldo()).getByText('320 pts')).toBeOnTheScreen()
    expect(screen.getByText('Nenhum prêmio disponível')).toBeOnTheScreen()
    expect(screen.getByText('Os prêmios deste estabelecimento aparecem aqui quando forem cadastrados.')).toBeOnTheScreen()
    expect(screen.queryByRole('header', { name: 'Prêmios' })).not.toBeOnTheScreen()
  })

  it('mostra o erro quando a primeira carga falha e deixa tentar de novo puxando', async () => {
    listarMeusPontosMock.mockRejectedValue(new Error('falhou'))
    listarPremiosMock.mockResolvedValue(PREMIOS)
    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.queryByText('Seu saldo aqui')).not.toBeOnTheScreen()
    responder()

    await puxarParaAtualizar('erro-premios')

    expect(await screen.findByText('Seu saldo aqui')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('tenta de novo pelo botão quando a primeira carga falha', async () => {
    listarMeusPontosMock.mockResolvedValue(PONTOS)
    listarPremiosMock.mockRejectedValue(new Error('falhou'))
    await abrir()
    await screen.findByRole('alert')
    responder()

    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Seu saldo aqui')).toBeOnTheScreen()
  })

  it('mantém saldo e prêmios com o erro acima quando uma recarga falha', async () => {
    responder()
    await abrirCarregado()
    listarPremiosMock.mockRejectedValue(new Error('falhou'))
    listarMeusPontosMock.mockResolvedValue([{ ...PONTOS[0], pontos: 10 }])

    await puxarParaAtualizar()

    expect(await screen.findByText(ERRO_CARGA)).toBeOnTheScreen()
    expect(within(cartaoDoSaldo()).getByText('320 pts')).toBeOnTheScreen()
    expect(screen.getByText('30% de desconto')).toBeOnTheScreen()
    responder()

    await puxarParaAtualizar()

    expect(screen.queryByText(ERRO_CARGA)).not.toBeOnTheScreen()
  })

  it('ignora a resposta de uma carga mais antiga', async () => {
    responder()
    await abrirCarregado()
    let responderAntiga: (valor: PontosNoEstabelecimento[]) => void = () => {}
    listarMeusPontosMock.mockReturnValueOnce(new Promise((resolver) => (responderAntiga = resolver)))
    await puxarParaAtualizar()
    listarMeusPontosMock.mockResolvedValueOnce([{ ...PONTOS[0], pontos: 500 }])
    await puxarParaAtualizar()
    await within(cartaoDoSaldo()).findByText('500 pts')

    await act(async () => responderAntiga([{ ...PONTOS[0], pontos: 10 }]))

    expect(within(cartaoDoSaldo()).getByText('500 pts')).toBeOnTheScreen()
  })
})
