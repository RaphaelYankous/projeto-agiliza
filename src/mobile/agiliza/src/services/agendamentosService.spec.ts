import { AxiosError } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  AgendamentoError,
  STATUS_AGENDAMENTO,
  cancelarAgendamento,
  marcarNaoCompareceu,
  buscarResumoMensal,
  buscarFuncionamentoEstabelecimento,
  criarAgendamento,
  listarHorariosDisponiveis,
  listarMeusAgendamentos,
  podeCancelar,
  podeMarcarNaoCompareceu,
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

  it('carrega o funcionamento do estabelecimento informado', async () => {
    const funcionamento = { nome: 'Barbearia Central', horarioAbertura: '09:00:00', horarioFechamento: '18:00:00' }
    const adapter = respondendo(200, funcionamento)
    api.defaults.adapter = adapter

    await expect(buscarFuncionamentoEstabelecimento('est 1')).resolves.toEqual(funcionamento)
    expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est%201')
  })

  it('consulta horários por profissional, serviço e data', async () => {
    const adapter = respondendo(200, ['09:00:00', '09:30'])
    api.defaults.adapter = adapter

    await expect(listarHorariosDisponiveis('prof-1', 'serv-1', '2026-11-23')).resolves.toEqual(['09:00', '09:30'])
    expect(adapter.mock.calls[0][0].url).toBe('/profissionais/prof-1/horarios-disponiveis')
    expect(adapter.mock.calls[0][0].params).toEqual({ data: '2026-11-23', servicoId: 'serv-1' })
  })

  it('cria agendamento com o horário selecionado', async () => {
    const adapter = respondendo(201)
    api.defaults.adapter = adapter
    const dados = { profissionalId: 'prof-1', servicoId: 'serv-1', dataHoraInicio: '2026-11-23T09:30:00' }

    await expect(criarAgendamento(dados)).resolves.toBeUndefined()
    expect(adapter.mock.calls[0][0].url).toBe('/agendamentos')
    expect(adapter.mock.calls[0][0].method).toBe('post')
    expect(JSON.parse(adapter.mock.calls[0][0].data)).toEqual(dados)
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

  it('libera cancelamento só para agendamento pendente antes do início', () => {
    const agora = new Date('2026-11-09T10:00:00')
    expect(podeCancelar(STATUS_AGENDAMENTO.PENDENTE, '2026-11-09T10:01:00', agora)).toBe(true)
    expect(podeCancelar(STATUS_AGENDAMENTO.PENDENTE, '2026-11-09T10:00:00', agora)).toBe(false)
    expect(podeCancelar(STATUS_AGENDAMENTO.PENDENTE, '2026-11-09T09:59:00', agora)).toBe(false)
    expect(podeCancelar(STATUS_AGENDAMENTO.CONCLUIDO, '2026-11-09T11:00:00', agora)).toBe(false)
    expect(podeCancelar(STATUS_AGENDAMENTO.CANCELADO, '2026-11-09T11:00:00', agora)).toBe(false)
    expect(podeCancelar(STATUS_AGENDAMENTO.NAO_COMPARECEU, '2026-11-09T11:00:00', agora)).toBe(false)
  })

  it('libera o registro de não comparecimento do início até o fim do dia', () => {
    const agora = new Date('2026-11-09T10:00:00')
    expect(podeMarcarNaoCompareceu(STATUS_AGENDAMENTO.PENDENTE, '2026-11-09T10:00:00', agora)).toBe(true)
    expect(podeMarcarNaoCompareceu(STATUS_AGENDAMENTO.CONCLUIDO, '2026-11-09T09:00:00', agora)).toBe(true)
    expect(podeMarcarNaoCompareceu(STATUS_AGENDAMENTO.PENDENTE, '2026-11-09T23:59:59', new Date('2026-11-10T00:00:00'))).toBe(false)
    expect(podeMarcarNaoCompareceu(STATUS_AGENDAMENTO.CANCELADO, '2026-11-09T09:00:00', agora)).toBe(false)
  })

  it('cancela o agendamento enviando DELETE com o id codificado', async () => {
    const adapter = respondendo(204)
    api.defaults.adapter = adapter

    await expect(cancelarAgendamento('ag/1')).resolves.toBeUndefined()
    expect(adapter.mock.calls[0][0].method).toBe('delete')
    expect(adapter.mock.calls[0][0].url).toBe('/agendamentos/ag%2F1')
  })

  it('marca não comparecimento enviando POST com o id codificado', async () => {
    const adapter = respondendo(204)
    api.defaults.adapter = adapter

    await expect(marcarNaoCompareceu('ag/1')).resolves.toBeUndefined()
    expect(adapter.mock.calls[0][0].method).toBe('post')
    expect(adapter.mock.calls[0][0].url).toBe('/agendamentos/ag%2F1/nao-compareceu')
  })

  it('traduz erro de conexão sem resposta ao cancelar', async () => {
    api.defaults.adapter = jest.fn(() => Promise.reject(new AxiosError('Network Error')))

    await expect(cancelarAgendamento('ag-1')).rejects.toThrow(
      new AgendamentoError('Não foi possível cancelar o agendamento. Verifique sua conexão e tente novamente.'),
    )
  })

  it.each([
    [409, { message: 'Cancelamento permitido até 2 horas antes.' }, 'Cancelamento permitido até 2 horas antes.'],
    [409, {}, 'Este agendamento não pode mais ser cancelado.'],
    [404, { message: 'erro interno' }, 'Agendamento não encontrado.'],
    [403, { message: 'Você só pode cancelar os seus próprios agendamentos.' }, 'Você só pode cancelar os seus próprios agendamentos.'],
    [403, {}, 'Você não tem permissão para cancelar este agendamento.'],
    [500, { message: 'erro interno' }, 'Não foi possível cancelar o agendamento agora. Tente novamente em instantes.'],
  ])('traduz o status %i ao cancelar agendamento', async (status, corpo, mensagem) => {
    api.defaults.adapter = respondendo(status, corpo)

    await expect(cancelarAgendamento('ag-1')).rejects.toThrow(new AgendamentoError(mensagem))
  })

  it('libera não compareceu só do início até o fim do dia do atendimento', () => {
    const inicio = '2026-11-09T10:00:00'
    expect(podeMarcarNaoCompareceu(STATUS_AGENDAMENTO.PENDENTE, inicio, new Date('2026-11-09T09:59:00'))).toBe(false)
    expect(podeMarcarNaoCompareceu(STATUS_AGENDAMENTO.PENDENTE, inicio, new Date('2026-11-09T10:00:00'))).toBe(true)
    expect(podeMarcarNaoCompareceu(STATUS_AGENDAMENTO.CONCLUIDO, inicio, new Date('2026-11-09T23:59:00'))).toBe(true)
    expect(podeMarcarNaoCompareceu(STATUS_AGENDAMENTO.PENDENTE, inicio, new Date('2026-11-10T00:00:00'))).toBe(false)
    expect(podeMarcarNaoCompareceu(STATUS_AGENDAMENTO.CANCELADO, inicio, new Date('2026-11-09T11:00:00'))).toBe(false)
    expect(podeMarcarNaoCompareceu(STATUS_AGENDAMENTO.NAO_COMPARECEU, inicio, new Date('2026-11-09T11:00:00'))).toBe(false)
  })

  it('marca o não compareceu enviando POST com o id codificado', async () => {
    const adapter = respondendo(204)
    api.defaults.adapter = adapter

    await expect(marcarNaoCompareceu('ag/1')).resolves.toBeUndefined()
    expect(adapter.mock.calls[0][0].method).toBe('post')
    expect(adapter.mock.calls[0][0].url).toBe('/agendamentos/ag%2F1/nao-compareceu')
  })

  it('traduz erro de conexão sem resposta ao marcar não compareceu', async () => {
    api.defaults.adapter = jest.fn(() => Promise.reject(new AxiosError('Network Error')))

    await expect(marcarNaoCompareceu('ag-1')).rejects.toThrow(
      new AgendamentoError(
        'Não foi possível registrar o não comparecimento. Verifique sua conexão e tente novamente.',
      ),
    )
  })

  it.each([
    [
      409,
      { message: 'Atendimento ainda não começou.' },
      'Atendimento ainda não começou.',
    ],
    [409, {}, 'Não é possível marcar este atendimento como não compareceu.'],
    [404, { message: 'erro interno' }, 'Agendamento não encontrado.'],
    [
      403,
      { message: 'Este atendimento é de outro profissional.' },
      'Este atendimento é de outro profissional.',
    ],
    [403, {}, 'Você não tem permissão para marcar este atendimento como não compareceu.'],
    [
      500,
      { message: 'erro interno' },
      'Não foi possível registrar o não comparecimento agora. Tente novamente em instantes.',
    ],
  ])('traduz o status %i ao marcar não compareceu', async (status, corpo, mensagem) => {
    api.defaults.adapter = respondendo(status, corpo)

    await expect(marcarNaoCompareceu('ag-1')).rejects.toThrow(new AgendamentoError(mensagem))
  })
})

describe('buscarResumoMensal', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('busca o resumo do mês do estabelecimento', async () => {
    const resumo = { servicosRealizados: 14, agendamentos: 30, faturamentoEstimado: 62000, agendamentosHoje: 4 }
    const adapter = respondendo(200, resumo)
    api.defaults.adapter = adapter

    await expect(buscarResumoMensal('est-1')).resolves.toEqual(resumo)
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/agendamentos/resumo/est-1')
  })

  it('propaga a falha da requisição', async () => {
    api.defaults.adapter = respondendo(500)

    await expect(buscarResumoMensal('est-1')).rejects.toThrow()
  })
})
