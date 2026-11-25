import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library'
import {
  buscarEstabelecimento,
  listarServicosPublicos,
} from '@/services/estabelecimentoService'
import { listarProfissionaisPublicos } from '@/services/profissionaisService'
import { DetalhesEstabelecimento } from './DetalhesEstabelecimento'

jest.mock('@/services/estabelecimentoService', () => ({
  buscarEstabelecimento: jest.fn(),
  listarServicosPublicos: jest.fn(),
}))

jest.mock('@/services/profissionaisService', () => ({
  listarProfissionaisPublicos: jest.fn(),
}))

const buscarEstabelecimentoMock = jest.mocked(buscarEstabelecimento)
const listarServicosMock = jest.mocked(listarServicosPublicos)
const listarProfissionaisMock = jest.mocked(listarProfissionaisPublicos)

describe('DetalhesEstabelecimento', () => {
  beforeEach(() => {
    buscarEstabelecimentoMock.mockResolvedValue({
      id: 'est-1',
      nome: 'Salão Cabelo & Cia',
      endereco: 'Av. Afonso Pena, 1500',
      descricao: 'Corte e tratamento de cabelo',
    })
    listarServicosMock.mockResolvedValue([{ id: 'serv-1', nome: 'Corte', preco: 8000 }])
    listarProfissionaisMock.mockResolvedValue([{
      id: 'prof-1',
      nome: 'Ana',
      sobrenome: 'Silva',
      email: '',
      foto: null,
      servicos: [{ id: 'serv-1', nome: 'Corte' }],
      temHorarios: true,
    }])
  })

  it('mostra o serviço, permite escolher profissional e exibe o botão de agendamento', async () => {
    await renderRouter(
      { 'cliente/estabelecimento/[id]': DetalhesEstabelecimento },
      { initialUrl: '/cliente/estabelecimento/est-1' },
    )

    expect(await screen.findByText('Salão Cabelo & Cia')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: /Corte/ })).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: 'Ana Silva' })).toBeOnTheScreen()
    expect(screen.getByTestId('opcao-sem-foto-prof-1')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Agendar horário' })).toBeDisabled()

    await fireEvent.press(screen.getByRole('radio', { name: /Corte/ }))
    await fireEvent.press(screen.getByRole('radio', { name: 'Ana Silva' }))

    await waitFor(() => expect(screen.getByRole('button', { name: 'Agendar horário' })).toBeEnabled())
  })

  it('mostra a foto do profissional ao lado do nome na lista de escolha', async () => {
    listarProfissionaisMock.mockResolvedValue([
      {
        id: 'prof-1',
        nome: 'Ana',
        sobrenome: 'Silva',
        email: '',
        foto: 'https://cdn.agiliza.dev/ana.jpg',
        servicos: [{ id: 'serv-1', nome: 'Corte' }],
        temHorarios: true,
      },
    ])

    await renderRouter(
      { 'cliente/estabelecimento/[id]': DetalhesEstabelecimento },
      { initialUrl: '/cliente/estabelecimento/est-1' },
    )

    expect(await screen.findByTestId('foto-opcao-prof-1')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: 'Ana Silva' })).toBeOnTheScreen()
    expect(screen.queryByTestId('opcao-sem-foto-prof-1')).not.toBeOnTheScreen()
  })
})
