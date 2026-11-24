import { AxiosError } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  AgendamentoError,
  STATUS_AGENDAMENTO,
  listarMeusAgendamentos,
  type AgendamentoDoCliente,
} from './agendamentosService'

const adapterOriginal = api.defaults.adapter

const AGENDAMENTO: AgendamentoDoCliente = {
  id: 'ag-1',
  status: STATUS_AGENDAMENTO.CONCLUIDO,
  dataHoraInicio: '2026-09-03T14:00:00.000Z',
  dataHoraFim: '2026-09-03T15:00:00.000Z',
  clienteId: 'cli-1',
  servico: { id: 'srv-1', nome: 'Combo Corte + Barba' },
  profissional: { id: 'prof-1', nome: 'Carla', sobrenome: 'Mendes' },
  estabelecimento: { id: 'est-1', nome: 'Barbearia Silva', fotoAtualizadaEm: null },
}

describe('agendamentosService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('lista os agendamentos do cliente autenticado', async () => {
    const adapter = respondendo(200, [AGENDAMENTO])
    api.defaults.adapter = adapter

    await expect(listarMeusAgendamentos()).resolves.toEqual([AGENDAMENTO])
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/agendamentos/meus')
  })

  it('traduz erro de conexão sem resposta', async () => {
    api.defaults.adapter = jest.fn(() => Promise.reject(new AxiosError('Network Error')))

    await expect(listarMeusAgendamentos()).rejects.toThrow(
      new AgendamentoError('Não foi possível carregar o agendamento. Verifique sua conexão e tente novamente.'),
    )
  })

  it.each([
    [404, 'Agendamento não encontrado.'],
    [403, 'Você não tem permissão para acessar este agendamento.'],
    [500, 'Não foi possível carregar o agendamento agora. Tente novamente em instantes.'],
  ])('traduz o status %i ao listar agendamentos', async (status, mensagem) => {
    api.defaults.adapter = respondendo(status, { message: 'erro interno' })

    await expect(listarMeusAgendamentos()).rejects.toThrow(new AgendamentoError(mensagem))
  })
})
