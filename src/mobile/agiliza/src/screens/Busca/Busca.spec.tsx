import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library'
import { buscarEstabelecimentos } from '@/services/estabelecimentoService'
import { Busca } from './Busca'

jest.mock('@/services/estabelecimentoService', () => ({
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
    totalAvaliacoes: 12,
  },
]

async function abrir() {
  return renderRouter({ 'cliente/busca': Busca }, { initialUrl: '/cliente/busca' })
}

describe('Busca', () => {
  beforeEach(() => {
    buscarMock.mockReset()
    buscarMock.mockResolvedValue(resultados)
  })

  it('mostra busca, filtros, mapa e estabelecimentos da API', async () => {
    await abrir()

    expect(screen.getByText('Encontre seu próximo cuidado')).toBeOnTheScreen()
    expect(screen.getByLabelText('Buscar serviço ou salão')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Todos' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Cabelo' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Unhas' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Estética' })).toBeOnTheScreen()
    expect(screen.getByLabelText('Mapa dos estabelecimentos')).toBeOnTheScreen()
    expect(await screen.findByText('Salão Cabelo & Cia')).toBeOnTheScreen()
  })

  it('busca pelo texto digitado e seleciona uma categoria', async () => {
    await abrir()
    await screen.findByText('Salão Cabelo & Cia')

    await act(async () => fireEvent.changeText(screen.getByLabelText('Buscar serviço ou salão'), 'cabelo'))
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Cabelo' })))

    expect(screen.getByRole('button', { name: 'Cabelo' }).props.accessibilityState.selected).toBe(true)
    await waitFor(() => expect(buscarMock).toHaveBeenLastCalledWith({ nome: 'cabelo' }))
  })
})
