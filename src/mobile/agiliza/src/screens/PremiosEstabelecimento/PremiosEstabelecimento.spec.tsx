import * as Haptics from 'expo-haptics'
import { router, Stack } from 'expo-router'
import { Text } from 'react-native'
import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library'
import PremiosDoEstabelecimento from '@/app/(logado)/cliente/fidelidade/[id]'
import {
  ResgateError,
  listarMeusPontos,
  listarPremiosDoEstabelecimento,
  resgatarPremio,
  type ComprovanteResgate,
  type PontosNoEstabelecimento,
} from '@/services/fidelidadeService'
import type { Premio } from '@/services/premiosService'

jest.mock('@/services/fidelidadeService', () => {
  const real = jest.requireActual('@/services/fidelidadeService')
  return { ...real, listarMeusPontos: jest.fn(), listarPremiosDoEstabelecimento: jest.fn(), resgatarPremio: jest.fn() }
})

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: 'success' },
}))

const listarMeusPontosMock = jest.mocked(listarMeusPontos)
const listarPremiosMock = jest.mocked(listarPremiosDoEstabelecimento)
const resgatarMock = jest.mocked(resgatarPremio)
const vibrarMock = jest.mocked(Haptics.notificationAsync)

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
      inicio: () => <Text>Tela de origem</Text>,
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
    resgatarMock.mockReset()
    vibrarMock.mockClear()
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

  describe('resgate', () => {
    const DATA_HORA = new Date(2026, 10, 15, 14, 32).toISOString()

    function comprovante(premio: Premio, saldoRestante: number): ComprovanteResgate {
      return {
        estabelecimento: { id: 'est-1', nome: 'Barbearia Agiliza' },
        servico: premio.servico,
        desconto: premio.desconto,
        pontosGastos: premio.pontosNecessarios,
        dataHora: DATA_HORA,
        saldoRestante,
      }
    }

    function painel() {
      return screen.getByText('Resgatar prêmio?').parent!.parent!.parent!
    }

    async function pedirResgate(desconto = '30% de desconto', servico = 'Corte Clássico') {
      await fireEvent.press(within(cardDoPremio(desconto, servico)).getByRole('button', { name: 'Resgatar' }))
    }

    async function confirmar() {
      await fireEvent.press(screen.getByRole('button', { name: 'Confirmar resgate' }))
    }

    function valoresDoPainel() {
      return within(painel())
        .getAllByText(/./)
        .map((texto) => texto.props.children)
        .filter((texto) => typeof texto === 'string')
    }

    it('abre a confirmação com o estabelecimento, o serviço, o desconto, os pontos e o saldo que vai sobrar', async () => {
      responder()
      await abrirCarregado()

      await pedirResgate()

      expect(screen.getByText('Confira os dados. Os pontos são descontados na hora.')).toBeOnTheScreen()
      expect(valoresDoPainel()).toEqual(
        expect.arrayContaining([
          'Estabelecimento',
          'Barbearia Agiliza',
          'Serviço',
          'Corte Clássico',
          'Desconto',
          '30%',
          'Pontos gastos',
          '150 pts',
          'Saldo depois do resgate',
          '170 pts',
        ]),
      )
      const textos = valoresDoPainel()
      expect(textos.indexOf('Confirmar resgate')).toBeLessThan(textos.indexOf('Cancelar'))
    })

    it('fecha sem resgatar ao tocar Cancelar', async () => {
      responder()
      await abrirCarregado()
      await pedirResgate()

      await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))

      expect(screen.queryByText('Resgatar prêmio?')).not.toBeOnTheScreen()
      expect(resgatarMock).not.toHaveBeenCalled()
    })

    it('fecha sem resgatar quando o painel é dispensado', async () => {
      responder()
      await abrirCarregado()
      await pedirResgate()

      await fireEvent.press(screen.getByRole('button', { name: 'Fechar painel' }))

      expect(screen.queryByText('Resgatar prêmio?')).not.toBeOnTheScreen()
      expect(resgatarMock).not.toHaveBeenCalled()
    })

    it('trava o painel e não envia de novo enquanto o resgate não termina', async () => {
      responder()
      await abrirCarregado()
      resgatarMock.mockReturnValue(new Promise(() => {}))
      await pedirResgate()

      const botao = screen.getByRole('button', { name: 'Confirmar resgate' })
      await act(async () => {
        fireEvent.press(botao)
        fireEvent.press(botao)
      })

      const resgatando = screen.getByRole('button', { name: 'Resgatando…' })
      expect(resgatando).toBeDisabled()
      expect(resgatando).toBeBusy()
      expect(screen.getByText('Resgatar prêmio?')).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Fechar painel' })).toBeDisabled()
      expect(resgatarMock).toHaveBeenCalledTimes(1)
      expect(resgatarMock).toHaveBeenCalledWith('p-1')
    })

    it('vibra, fecha o painel e mostra o comprovante com o saldo e os prêmios recalculados', async () => {
      responder()
      await abrirCarregado()
      resgatarMock.mockResolvedValue(comprovante(PREMIOS[0], 170))
      await pedirResgate()

      await confirmar()

      const comprovanteNaTela = await screen.findByTestId('comprovante-resgate')
      expect(vibrarMock).toHaveBeenCalledWith('success')
      expect(screen.queryByText('Resgatar prêmio?')).not.toBeOnTheScreen()
      expect(screen).toHavePathname('/cliente/fidelidade/est-1')
      expect(within(comprovanteNaTela).getByRole('header', { name: 'Resgate confirmado' })).toBeOnTheScreen()
      for (const texto of ['Barbearia Agiliza', 'Corte Clássico', '30%', '150 pts', '15/11/2026 às 14:32']) {
        expect(within(comprovanteNaTela).getByText(texto)).toBeOnTheScreen()
      }
      expect(within(comprovanteNaTela).getByText('Apresente este comprovante no balcão.')).toBeOnTheScreen()
      expect(within(comprovanteNaTela).getByText('Uma cópia também é enviada para o seu e-mail.')).toBeOnTheScreen()
      expect(within(cartaoDoSaldo()).getByText('170 pts')).toBeOnTheScreen()
      expect(within(cardDoPremio('30% de desconto', 'Corte Clássico')).getByRole('button', { name: 'Resgatar' })).toBeOnTheScreen()
      expect(within(cardDoPremio('50% de desconto', 'Barba completa')).getByText('Faltam 150 pts')).toBeOnTheScreen()
      expect(listarMeusPontosMock).toHaveBeenCalledTimes(1)
      expect(listarPremiosMock).toHaveBeenCalledTimes(1)
    })

    it('mantém o comprovante ao puxar a tela e só o tira pelo X', async () => {
      responder()
      await abrirCarregado()
      resgatarMock.mockResolvedValue(comprovante(PREMIOS[0], 170))
      await pedirResgate()
      await confirmar()
      await screen.findByTestId('comprovante-resgate')
      responder([{ ...PONTOS[0], pontos: 170 }], PREMIOS)

      await puxarParaAtualizar()

      expect(screen.getByTestId('comprovante-resgate')).toBeOnTheScreen()

      await fireEvent.press(screen.getByRole('button', { name: 'Fechar comprovante' }))

      expect(screen.queryByTestId('comprovante-resgate')).not.toBeOnTheScreen()
    })

    it('troca o comprovante pelo do novo resgate', async () => {
      responder()
      await abrirCarregado()
      resgatarMock.mockResolvedValueOnce(comprovante(PREMIOS[0], 170))
      await pedirResgate()
      await confirmar()
      await screen.findByTestId('comprovante-resgate')
      resgatarMock.mockResolvedValueOnce(comprovante(PREMIOS[0], 20))

      await pedirResgate()
      await confirmar()

      expect(await within(cartaoDoSaldo()).findByText('20 pts')).toBeOnTheScreen()
      expect(screen.getAllByTestId('comprovante-resgate')).toHaveLength(1)
      expect(screen.getAllByText('Resgate confirmado')).toHaveLength(1)
    })

    it('não mostra mais o comprovante depois de sair da tela e voltar', async () => {
      responder()
      await abrir('/inicio')
      await act(async () => router.push('/cliente/fidelidade/est-1?nome=Barbearia%20Agiliza'))
      await screen.findByText('Seu saldo aqui')
      resgatarMock.mockResolvedValue(comprovante(PREMIOS[0], 170))
      await pedirResgate()
      await confirmar()
      await screen.findByTestId('comprovante-resgate')

      await act(async () => router.back())
      await screen.findByText('Tela de origem')
      await act(async () => router.push('/cliente/fidelidade/est-1?nome=Barbearia%20Agiliza'))
      await screen.findByText('Seu saldo aqui')

      expect(screen.queryByTestId('comprovante-resgate')).not.toBeOnTheScreen()
    })

    it.each([
      ['409', new ResgateError('Saldo de pontos insuficiente para resgatar este prêmio.', true)],
      ['404', new ResgateError('Prêmio não encontrado.', true)],
    ])('fecha o painel, mostra a mensagem e recarrega a tela num %s', async (_status, erro) => {
      responder()
      await abrirCarregado()
      resgatarMock.mockRejectedValue(erro)
      await pedirResgate()
      responder([{ ...PONTOS[0], pontos: 100 }], PREMIOS)

      await confirmar()

      expect(await screen.findByRole('alert')).toHaveTextContent(erro.message)
      expect(screen.queryByText('Resgatar prêmio?')).not.toBeOnTheScreen()
      expect(await within(cartaoDoSaldo()).findByText('100 pts')).toBeOnTheScreen()
      expect(listarMeusPontosMock).toHaveBeenCalledTimes(2)
      expect(listarPremiosMock).toHaveBeenCalledTimes(2)
      expect(screen.queryByTestId('comprovante-resgate')).not.toBeOnTheScreen()
      expect(vibrarMock).not.toHaveBeenCalled()
    })

    it('mantém o painel aberto com o erro e deixa tentar de novo sem mexer na tela', async () => {
      responder()
      await abrirCarregado()
      resgatarMock.mockRejectedValueOnce(
        new ResgateError('Não foi possível resgatar o prêmio. Verifique sua conexão e tente novamente.', false),
      )
      await pedirResgate()

      await confirmar()

      expect(await within(painel()).findByRole('alert')).toHaveTextContent(
        'Não foi possível resgatar o prêmio. Verifique sua conexão e tente novamente.',
      )
      expect(screen.getByRole('button', { name: 'Confirmar resgate' })).toBeEnabled()
      expect(within(cartaoDoSaldo()).getByText('320 pts')).toBeOnTheScreen()
      expect(listarMeusPontosMock).toHaveBeenCalledTimes(1)
      expect(vibrarMock).not.toHaveBeenCalled()
      resgatarMock.mockResolvedValueOnce(comprovante(PREMIOS[0], 170))

      await confirmar()

      expect(await screen.findByTestId('comprovante-resgate')).toBeOnTheScreen()
      expect(screen.queryByText('Resgatar prêmio?')).not.toBeOnTheScreen()
    })
  })
})
