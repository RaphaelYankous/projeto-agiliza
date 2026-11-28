import { act, fireEvent, renderRouter, screen, waitFor, within } from 'expo-router/testing-library'
import { View } from 'react-native'
import { api } from '@/services/api'
import { buscarEstabelecimentos } from '@/services/estabelecimentoService'
import { Busca } from './Busca'

jest.mock('@/services/estabelecimentoService', () => ({
  ...jest.requireActual('@/services/estabelecimentoService'),
  buscarEstabelecimentos: jest.fn(),
}))

const buscarMock = jest.mocked(buscarEstabelecimentos)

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
})
