import { AxiosError } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import { consultarMinhaAgenda, mensagemDeErroDaAgenda } from './agendaProfissionalService'

const adapterOriginal = api.defaults.adapter
const AGENDA = {
  data: '2030-10-21',
  fidelidade: true,
  disponibilidades: [{ horaInicio: '09:00', horaFim: '12:00' }],
  bloqueios: [{ id: 'b-1', horaInicio: '11:00', horaFim: '11:30', motivo: 'Almoço' }],
  agendamentos: [
    {
      id: 'a-1',
      horaInicio: '2030-10-21T09:00:00',
      horaFim: '2030-10-21T09:30:00',
      cliente: 'Roberto',
      servico: 'Corte',
      status: 0,
    },
  ],
}
const PADRAO = 'Não foi possível acessar a agenda. Tente novamente.'

async function erroDa(status: number, data?: unknown) {
  api.defaults.adapter = respondendo(status, data)
  return api.get('/qualquer').catch((erro: unknown) => erro)
}

describe('agendaProfissionalService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('consulta a agenda do dia com a data escolhida', async () => {
    const adapter = respondendo(200, AGENDA)
    api.defaults.adapter = adapter

    await expect(consultarMinhaAgenda('2030-10-21')).resolves.toEqual(AGENDA)
    const config = adapter.mock.calls[0][0]
    expect(config.method).toBe('get')
    expect(config.url).toBe('/minha-agenda')
    expect(config.params).toEqual({ data: '2030-10-21' })
  })

  describe('mensagemDeErroDaAgenda', () => {
    it('avisa quando o perfil ainda não está vinculado a um estabelecimento', async () => {
      const erro = await erroDa(404)

      expect(mensagemDeErroDaAgenda(erro)).toBe(
        'Seu perfil profissional ainda não está vinculado a um estabelecimento.',
      )
    })

    it('usa a mensagem da API quando falta permissão', async () => {
      const erro = await erroDa(403, { message: 'Acesso negado pela API.' })

      expect(mensagemDeErroDaAgenda(erro)).toBe('Acesso negado pela API.')
    })

    it('usa mensagens próprias quando a API não detalha a falha', async () => {
      expect(mensagemDeErroDaAgenda(await erroDa(403))).toBe(
        'Você não tem permissão para acessar a agenda.',
      )
      expect(mensagemDeErroDaAgenda(await erroDa(400))).toBe('A data informada é inválida.')
    })

    it('usa a mensagem da API quando a data é recusada', async () => {
      const erro = await erroDa(400, { message: 'Data fora do período permitido.' })

      expect(mensagemDeErroDaAgenda(erro)).toBe('Data fora do período permitido.')
    })

    it('avisa sobre a conexão quando não há resposta do servidor', () => {
      expect(mensagemDeErroDaAgenda(new AxiosError('Network Error'))).toBe(
        'Não foi possível acessar a agenda. Verifique sua conexão e tente novamente.',
      )
    })

    it('usa a mensagem padrão nos erros do servidor e fora do axios', async () => {
      expect(mensagemDeErroDaAgenda(await erroDa(500, { message: 'Internal server error' }))).toBe(PADRAO)
      expect(mensagemDeErroDaAgenda(new Error('falhou'))).toBe(PADRAO)
    })
  })
})
