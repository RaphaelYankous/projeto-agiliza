import { act, fireEvent, renderRouter, screen, waitFor, within } from 'expo-router/testing-library'
import * as Location from 'expo-location'
import { Alert, AppState, Linking, View, type AlertButton, type AppStateStatus } from 'react-native'
import { LIMITE_POSICAO_MS } from '@/hooks/useLocalizacao'
import { api } from '@/services/api'
import { buscarEstabelecimentos } from '@/services/estabelecimentoService'
import { Busca } from './Busca'

jest.mock('@/services/estabelecimentoService', () => ({
  ...jest.requireActual('@/services/estabelecimentoService'),
  buscarEstabelecimentos: jest.fn(),
}))

const buscarMock = jest.mocked(buscarEstabelecimentos)
const consultarPermissaoMock = jest.mocked(Location.getForegroundPermissionsAsync)
const pedirPermissaoMock = jest.mocked(Location.requestForegroundPermissionsAsync)
const posicaoMock = jest.mocked(Location.getCurrentPositionAsync)

type Permissao = Awaited<ReturnType<typeof Location.getForegroundPermissionsAsync>>

function permissao(status: 'granted' | 'denied' | 'undetermined', canAskAgain = status !== 'denied'): Permissao {
  return { status, granted: status === 'granted', canAskAgain, expires: 'never' } as Permissao
}

const CLIENTE = { latitude: -19.91, longitude: -43.95 }

const resultados = [
  {
    id: 'est-1',
    nome: 'Salão Cabelo & Cia',
    endereco: 'Av. Afonso Pena, 1500',
    descricao: 'Corte e tratamento de cabelo',
    latitude: -19.92,
    longitude: -43.94,
    distanciaKm: 1.2,
    avaliacaoMedia: 4.8,
    totalAvaliacoes: 312,
    precoMinimo: 3500,
    fotoAtualizadaEm: '2026-11-20T10:00:00.000Z',
    fidelidade: true,
  },
  {
    id: 'est-2',
    nome: 'Barbearia Nova',
    endereco: 'Rua da Bahia, 200',
    latitude: -19.93,
    longitude: -43.93,
    distanciaKm: null,
    avaliacaoMedia: null,
    totalAvaliacoes: 0,
    precoMinimo: null,
    fotoAtualizadaEm: null,
    fidelidade: false,
  },
]

const ROTULO_COMPLETO =
  'Salão Cabelo & Cia, Av. Afonso Pena, 1500, nota 4,8 de 5, 312 avaliações, a 1,2 km, a partir de R$ 35,00, tem programa de fidelidade'
const ROTULO_SEM_DADOS = 'Barbearia Nova, Rua da Bahia, 200, sem avaliações'

function card(nome: RegExp) {
  return screen.getByRole('button', { name: nome })
}

async function abrir() {
  return renderRouter(
    { 'cliente/busca': Busca, 'cliente/estabelecimento/[id]': () => <View testID="tela-detalhes" /> },
    { initialUrl: '/cliente/busca' },
  )
}

describe('Busca', () => {
  beforeEach(() => {
    buscarMock.mockReset()
    buscarMock.mockResolvedValue(resultados)
    consultarPermissaoMock.mockReset().mockResolvedValue(permissao('denied'))
    pedirPermissaoMock.mockReset().mockResolvedValue(permissao('denied'))
    posicaoMock.mockReset().mockRejectedValue(new Error('Localização indisponível'))
  })

  it('mostra busca, ordenações, mapa e estabelecimentos da API', async () => {
    await abrir()

    expect(screen.getByText('Encontre seu próximo cuidado')).toBeOnTheScreen()
    expect(screen.getByLabelText('Buscar serviço ou salão')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Usar distância' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Preço' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Nome' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Avaliação' })).toBeOnTheScreen()
    expect(screen.getByLabelText('Mapa dos estabelecimentos')).toBeOnTheScreen()
    expect(await screen.findByText('Salão Cabelo & Cia')).toBeOnTheScreen()
    expect(screen.getByText('Barbearia Nova')).toBeOnTheScreen()
  })

  it('busca pelo texto digitado e seleciona uma ordenação', async () => {
    await abrir()
    await screen.findByText('Salão Cabelo & Cia')

    await act(async () => fireEvent.changeText(screen.getByLabelText('Buscar serviço ou salão'), 'cabelo'))
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Nome' })))

    expect(screen.getByRole('button', { name: 'Nome' }).props.accessibilityState.selected).toBe(true)
    await waitFor(() => expect(buscarMock).toHaveBeenLastCalledWith({ nome: 'cabelo', ordenarPor: 'nome' }))
  })

  describe('cards', () => {
    it('mostra a nota com o total, a distância, o preço inicial e o ícone de fidelidade na foto', async () => {
      await abrir()
      const cartao = within(await screen.findByRole('button', { name: /^Salão Cabelo/ }))

      expect(cartao.getByText('★ 4,8 (312)')).toBeOnTheScreen()
      expect(cartao.getByText('1,2 km')).toBeOnTheScreen()
      expect(cartao.getByText('A partir de R$ 35,00')).toBeOnTheScreen()
      expect(cartao.getByTestId('selo-fidelidade', { includeHiddenElements: true })).toBeOnTheScreen()
      expect(cartao.getByText('Av. Afonso Pena, 1500')).toHaveProp('numberOfLines', 2)
      expect(card(/^Salão Cabelo/)).toHaveStyle({ flexDirection: 'row', borderWidth: 1 })
    })

    it('mostra a distância em metros abaixo de 1 km', async () => {
      buscarMock.mockResolvedValue([{ ...resultados[0], distanciaKm: 0.8 }])
      await abrir()

      expect(await screen.findByText('800 m')).toBeOnTheScreen()
    })

    it('esconde distância, preço e ícone de fidelidade quando não existem e mostra "Sem avaliações"', async () => {
      await abrir()
      const cartao = within(await screen.findByRole('button', { name: /^Barbearia Nova/ }))

      expect(cartao.getByText('Sem avaliações')).toBeOnTheScreen()
      expect(cartao.queryByText(/km|m$/)).not.toBeOnTheScreen()
      expect(cartao.queryByText(/A partir de/)).not.toBeOnTheScreen()
      expect(cartao.queryByTestId('selo-fidelidade', { includeHiddenElements: true })).not.toBeOnTheScreen()
      expect(screen.queryByText('Distância não informada')).not.toBeOnTheScreen()
    })

    it('mostra a foto do estabelecimento e o ícone de loja sem foto', async () => {
      await abrir()
      await screen.findByText('Salão Cabelo & Cia')

      const [comFoto, semFoto] = screen.getAllByTestId('foto-estabelecimento', { includeHiddenElements: true })
      expect(within(comFoto).getByRole('image', { includeHiddenElements: true })).toHaveProp('source', [
        { uri: `${api.defaults.baseURL}/estabelecimentos/est-1/foto?v=${new Date('2026-11-20T10:00:00.000Z').getTime()}` },
      ])
      expect(within(semFoto).getByTestId('icone-loja', { includeHiddenElements: true })).toBeOnTheScreen()
    })

    it('anuncia cada card como botão com o resumo e sem a foto separada', async () => {
      await abrir()
      await screen.findByText('Salão Cabelo & Cia')

      expect(screen.getByRole('button', { name: ROTULO_COMPLETO })).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: ROTULO_SEM_DADOS })).toBeOnTheScreen()
      expect(screen.queryByRole('image')).not.toBeOnTheScreen()
    })

    it('usa o singular no total de avaliações e no contador com um resultado', async () => {
      buscarMock.mockResolvedValue([{ ...resultados[0], totalAvaliacoes: 1 }])
      await abrir()

      expect(await screen.findByText('1 estabelecimento encontrado')).toBeOnTheScreen()
      expect(card(/nota 4,8 de 5, 1 avaliação,/)).toBeOnTheScreen()
    })

    it('mostra o total no plural com mais de um resultado', async () => {
      await abrir()

      expect(await screen.findByText('2 estabelecimentos encontrados')).toBeOnTheScreen()
    })

    it('abre os detalhes ao tocar em qualquer parte do card, sem o link "Detalhes"', async () => {
      await abrir()
      await screen.findByText('Salão Cabelo & Cia')
      expect(screen.queryByText('Detalhes')).not.toBeOnTheScreen()

      await act(async () => fireEvent.press(card(/^Salão Cabelo/)))

      expect(await screen.findByTestId('tela-detalhes')).toBeOnTheScreen()
      expect(screen).toHavePathname('/cliente/estabelecimento/est-1')
    })
  })

  describe('mapa', () => {
    const marcadores = () => screen.getAllByTestId('marcador', { includeHiddenElements: true })

    it('mostra só o nome e o endereço no balão de cada marcador', async () => {
      await abrir()
      await screen.findByText('Salão Cabelo & Cia')

      const [primeiro] = marcadores()
      expect(primeiro).toHaveProp('title', 'Salão Cabelo & Cia')
      expect(primeiro).toHaveProp('description', 'Av. Afonso Pena, 1500')
    })

    it('abre os detalhes do estabelecimento ao tocar no balão do marcador', async () => {
      await abrir()
      await screen.findByText('Barbearia Nova')

      const barbearia = marcadores().find((marcador) => marcador.props.title === 'Barbearia Nova')
      await act(async () => fireEvent(barbearia!, 'calloutPress'))

      expect(await screen.findByTestId('tela-detalhes')).toBeOnTheScreen()
      expect(screen).toHavePathname('/cliente/estabelecimento/est-2')
    })
  })

  describe('localização', () => {
    const selecionado = (nome: string) => screen.getByRole('button', { name: nome }).props.accessibilityState.selected
    const ordemDosCards = () =>
      screen.getAllByText(/^(Salão Cabelo & Cia|Barbearia Nova)$/).map((texto) => texto.props.children)

    function concederPermissao() {
      consultarPermissaoMock.mockResolvedValue(permissao('granted'))
      posicaoMock.mockResolvedValue({ coords: CLIENTE, timestamp: 0 } as Location.LocationObject)
      buscarMock.mockResolvedValue([
        { ...resultados[0], distanciaKm: 3.4 },
        { ...resultados[1], distanciaKm: 0.5 },
      ])
    }

    it('pede a permissão ao abrir quando ainda não há resposta', async () => {
      consultarPermissaoMock.mockResolvedValue(permissao('undetermined'))
      await abrir()

      await waitFor(() => expect(pedirPermissaoMock).toHaveBeenCalledTimes(1))
    })

    it('espera a resposta da permissão para fazer a primeira busca', async () => {
      consultarPermissaoMock.mockResolvedValue(permissao('undetermined'))
      let responder: (resposta: Permissao) => void = () => {}
      pedirPermissaoMock.mockReturnValue(new Promise((resolve) => (responder = resolve)))
      posicaoMock.mockResolvedValue({ coords: CLIENTE, timestamp: 0 } as Location.LocationObject)
      await abrir()

      await act(async () => jest.advanceTimersByTime(400))
      expect(screen.getByText('Buscando estabelecimentos…')).toBeOnTheScreen()
      expect(screen.queryByText('Salão Cabelo & Cia')).not.toBeOnTheScreen()
      expect(buscarMock).not.toHaveBeenCalled()

      await act(async () => responder(permissao('granted')))

      expect(await screen.findByText('Salão Cabelo & Cia')).toBeOnTheScreen()
      expect(buscarMock).toHaveBeenCalledWith({ nome: '', ordenarPor: 'distancia', lat: CLIENTE.latitude, lng: CLIENTE.longitude })
    })

    it('abre ordenada por distância com a permissão concedida', async () => {
      concederPermissao()
      await abrir()

      expect(await screen.findByText('Barbearia Nova')).toBeOnTheScreen()
      expect(selecionado('Usar distância')).toBe(true)
      expect(selecionado('Avaliação')).toBe(false)
      expect(ordemDosCards()).toEqual(['Barbearia Nova', 'Salão Cabelo & Cia'])
    })

    it('manda a posição na busca e mostra a distância nos cards', async () => {
      concederPermissao()
      await abrir()
      await screen.findByText('Barbearia Nova')

      expect(buscarMock).toHaveBeenCalledWith({ nome: '', ordenarPor: 'distancia', lat: CLIENTE.latitude, lng: CLIENTE.longitude })
      expect(within(card(/^Barbearia Nova/)).getByText('500 m')).toBeOnTheScreen()
      expect(within(card(/^Salão Cabelo/)).getByText('3,4 km')).toBeOnTheScreen()
    })

    it('abre ordenada por avaliação, sem alerta, com a permissão negada', async () => {
      await abrir()
      await screen.findByText('Salão Cabelo & Cia')

      expect(selecionado('Avaliação')).toBe(true)
      expect(selecionado('Usar distância')).toBe(false)
      expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
      expect(pedirPermissaoMock).not.toHaveBeenCalled()
      expect(buscarMock).toHaveBeenCalledWith({ nome: '', ordenarPor: 'avaliacao' })
    })

    it('abre ordenada por avaliação, sem alerta, quando a posição falha', async () => {
      consultarPermissaoMock.mockResolvedValue(permissao('granted'))
      await abrir()
      await screen.findByText('Salão Cabelo & Cia')

      expect(posicaoMock).toHaveBeenCalled()
      expect(selecionado('Avaliação')).toBe(true)
      expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    })

    it('abre ordenada por avaliação, sem alerta, quando a posição não chega em 10 segundos', async () => {
      consultarPermissaoMock.mockResolvedValue(permissao('granted'))
      posicaoMock.mockReturnValue(new Promise(() => {}))
      await abrir()

      await act(async () => jest.advanceTimersByTime(LIMITE_POSICAO_MS - 1))
      expect(buscarMock).not.toHaveBeenCalled()
      await act(async () => jest.advanceTimersByTime(1 + 300))

      expect(await screen.findByText('Salão Cabelo & Cia')).toBeOnTheScreen()
      expect(selecionado('Avaliação')).toBe(true)
      expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
      expect(buscarMock).toHaveBeenCalledWith({ nome: '', ordenarPor: 'avaliacao' })
    })

    it('mostra o ponto do cliente no mapa com a posição', async () => {
      concederPermissao()
      await abrir()
      await screen.findByText('Barbearia Nova')

      expect(screen.getByTestId('mapa', { includeHiddenElements: true })).toHaveProp('showsUserLocation', true)
    })

    it('não mostra o ponto do cliente no mapa sem a posição', async () => {
      await abrir()
      await screen.findByText('Barbearia Nova')

      expect(screen.getByTestId('mapa', { includeHiddenElements: true })).toHaveProp('showsUserLocation', false)
    })

    it('manda a posição em todas as buscas e a obtém uma vez só', async () => {
      concederPermissao()
      await abrir()
      await screen.findByText('Barbearia Nova')

      await act(async () => fireEvent.changeText(screen.getByLabelText('Buscar serviço ou salão'), 'cabelo'))
      await waitFor(() =>
        expect(buscarMock).toHaveBeenLastCalledWith({ nome: 'cabelo', ordenarPor: 'distancia', lat: CLIENTE.latitude, lng: CLIENTE.longitude }),
      )
      await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Preço' })))
      await waitFor(() =>
        expect(buscarMock).toHaveBeenLastCalledWith({ nome: 'cabelo', ordenarPor: 'preco', lat: CLIENTE.latitude, lng: CLIENTE.longitude }),
      )

      expect(selecionado('Preço')).toBe(true)
      expect(within(card(/^Barbearia Nova/)).getByText('500 m')).toBeOnTheScreen()
      expect(posicaoMock).toHaveBeenCalledTimes(1)
    })
  })

  describe('pílula "Usar distância" sem localização', () => {
    const MENSAGEM_RECUSADA = 'Para ordenar por distância, aceite o acesso à localização.'
    const MENSAGEM_BLOQUEADA = 'Permissão de localização negada. Libere o acesso nas configurações do aparelho.'
    const MENSAGEM_FALHA = 'Não foi possível obter sua localização. Tente novamente.'
    const POSICAO = { coords: CLIENTE, timestamp: 0 } as Location.LocationObject

    let alerta: jest.SpyInstance
    let abrirConfiguracoes: jest.SpyInstance

    const selecionado = (nome: string) => screen.getByRole('button', { name: nome }).props.accessibilityState.selected
    const tocar = (nome: string) => act(async () => fireEvent.press(screen.getByRole('button', { name: nome })))
    const botoesDoAlerta = () => alerta.mock.lastCall[2] as AlertButton[]
    const tocarNoAlerta = (texto: string) =>
      act(async () => botoesDoAlerta().find((botao) => botao.text === texto)?.onPress?.())

    async function voltarAoApp() {
      const ouvinte = jest.mocked(AppState.addEventListener).mock.lastCall?.[1] as (estado: AppStateStatus) => void
      await act(async () => ouvinte('active'))
    }

    async function abrirSemPosicao(podePerguntar: boolean) {
      consultarPermissaoMock.mockResolvedValue(permissao('denied', podePerguntar))
      await abrir()
      await screen.findByText('Salão Cabelo & Cia')
    }

    beforeEach(() => {
      alerta = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
      abrirConfiguracoes = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined)
    })

    afterEach(() => {
      alerta.mockRestore()
      abrirConfiguracoes.mockRestore()
    })

    it('mostra a janela de permissão de novo quando o sistema ainda deixa perguntar', async () => {
      await abrirSemPosicao(true)

      await tocar('Usar distância')

      expect(pedirPermissaoMock).toHaveBeenCalledTimes(1)
    })

    it('seleciona "Usar distância" e busca até ordenar por distância quando a permissão é concedida', async () => {
      await abrirSemPosicao(true)
      pedirPermissaoMock.mockResolvedValue(permissao('granted'))
      let entregarPosicao: (posicao: Location.LocationObject) => void = () => {}
      posicaoMock.mockReturnValue(new Promise((resolve) => (entregarPosicao = resolve)))
      buscarMock.mockResolvedValue([
        { ...resultados[0], distanciaKm: 3.4 },
        { ...resultados[1], distanciaKm: 0.5 },
      ])

      await tocar('Usar distância')

      expect(selecionado('Usar distância')).toBe(true)
      expect(screen.getByText('Buscando estabelecimentos…')).toBeOnTheScreen()
      expect(screen.queryByText('Salão Cabelo & Cia')).not.toBeOnTheScreen()

      await act(async () => entregarPosicao(POSICAO))

      expect(screen.getByText('Buscando estabelecimentos…')).toBeOnTheScreen()
      await waitFor(() =>
        expect(buscarMock).toHaveBeenLastCalledWith({ nome: '', ordenarPor: 'distancia', lat: CLIENTE.latitude, lng: CLIENTE.longitude }),
      )
      expect(await screen.findByText('Barbearia Nova')).toBeOnTheScreen()
      expect(within(card(/^Barbearia Nova/)).getByText('500 m')).toBeOnTheScreen()
      expect(selecionado('Usar distância')).toBe(true)
      expect(alerta).not.toHaveBeenCalled()
    })

    it('avisa e mantém a ordenação anterior quando a permissão é recusada de novo', async () => {
      await abrirSemPosicao(true)

      await tocar('Usar distância')

      expect(alerta).toHaveBeenCalledWith(MENSAGEM_RECUSADA, undefined, [{ text: 'OK' }])
      expect(selecionado('Avaliação')).toBe(true)
      expect(selecionado('Usar distância')).toBe(false)
      expect(posicaoMock).not.toHaveBeenCalled()
    })

    it('mostra o alerta das configurações sem pedir quando o sistema não deixa mais perguntar', async () => {
      await abrirSemPosicao(false)

      await tocar('Usar distância')

      expect(pedirPermissaoMock).not.toHaveBeenCalled()
      expect(alerta).toHaveBeenCalledWith(MENSAGEM_BLOQUEADA, undefined, [
        expect.objectContaining({ text: 'Cancelar', style: 'cancel' }),
        expect.objectContaining({ text: 'Abrir configurações' }),
      ])
    })

    it('mantém a ordenação anterior ao tocar em "Cancelar"', async () => {
      await abrirSemPosicao(false)
      await tocar('Usar distância')

      await tocarNoAlerta('Cancelar')

      expect(abrirConfiguracoes).not.toHaveBeenCalled()
      expect(selecionado('Avaliação')).toBe(true)
    })

    it('abre as configurações e mantém a ordenação anterior ao tocar em "Abrir configurações"', async () => {
      await abrirSemPosicao(false)
      await tocar('Usar distância')

      await tocarNoAlerta('Abrir configurações')

      expect(abrirConfiguracoes).toHaveBeenCalledTimes(1)
      expect(selecionado('Avaliação')).toBe(true)
    })

    it('ordena por distância ao voltar das configurações com a permissão liberada', async () => {
      await abrirSemPosicao(false)
      await tocar('Usar distância')
      await tocarNoAlerta('Abrir configurações')
      consultarPermissaoMock.mockResolvedValue(permissao('granted'))
      posicaoMock.mockResolvedValue(POSICAO)

      await voltarAoApp()

      await waitFor(() => expect(selecionado('Usar distância')).toBe(true))
      await waitFor(() =>
        expect(buscarMock).toHaveBeenLastCalledWith({ nome: '', ordenarPor: 'distancia', lat: CLIENTE.latitude, lng: CLIENTE.longitude }),
      )
      expect(alerta).toHaveBeenCalledTimes(1)
    })

    it('avisa a falha e mantém a ordenação ao voltar das configurações com a permissão e sem a posição', async () => {
      await abrirSemPosicao(false)
      await tocar('Usar distância')
      await tocarNoAlerta('Abrir configurações')
      consultarPermissaoMock.mockResolvedValue(permissao('granted'))

      await voltarAoApp()

      await waitFor(() => expect(alerta).toHaveBeenLastCalledWith(MENSAGEM_FALHA, undefined, [{ text: 'OK' }]))
      expect(selecionado('Avaliação')).toBe(true)
    })

    it('não muda nada ao voltar das configurações sem liberar a permissão', async () => {
      await abrirSemPosicao(false)
      await tocar('Usar distância')
      await tocarNoAlerta('Abrir configurações')

      await voltarAoApp()

      expect(alerta).toHaveBeenCalledTimes(1)
      expect(pedirPermissaoMock).not.toHaveBeenCalled()
      expect(posicaoMock).not.toHaveBeenCalled()
      expect(selecionado('Avaliação')).toBe(true)
    })

    it('avisa a falha e volta à ordenação anterior quando a posição falha depois de conceder', async () => {
      await abrirSemPosicao(true)
      pedirPermissaoMock.mockResolvedValue(permissao('granted'))

      await tocar('Usar distância')

      expect(alerta).toHaveBeenCalledWith(MENSAGEM_FALHA, undefined, [{ text: 'OK' }])
      expect(selecionado('Avaliação')).toBe(true)
      expect(selecionado('Usar distância')).toBe(false)
      expect(await screen.findByText('Salão Cabelo & Cia')).toBeOnTheScreen()
    })

    it('mantém outra ordenação escolhida enquanto a posição chega', async () => {
      await abrirSemPosicao(true)
      pedirPermissaoMock.mockResolvedValue(permissao('granted'))
      let entregarPosicao: (posicao: Location.LocationObject) => void = () => {}
      posicaoMock.mockReturnValue(new Promise((resolve) => (entregarPosicao = resolve)))

      await tocar('Usar distância')
      await tocar('Preço')
      await act(async () => entregarPosicao(POSICAO))

      expect(selecionado('Preço')).toBe(true)
      await waitFor(() =>
        expect(buscarMock).toHaveBeenLastCalledWith({ nome: '', ordenarPor: 'preco', lat: CLIENTE.latitude, lng: CLIENTE.longitude }),
      )
      expect(alerta).not.toHaveBeenCalled()
    })
  })
})
