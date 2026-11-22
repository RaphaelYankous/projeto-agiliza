import { AxiosError } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  criarBloqueio,
  listarBloqueios,
  mensagemDeErroDeBloqueio,
  removerBloqueio,
} from './bloqueiosService'

const adapterOriginal = api.defaults.adapter
const BLOQUEIO = { id: 'b-1', data: '2030-10-21', horaInicio: '11:30', horaFim: '12:30', motivo: 'Almoço' }
const PADRAO = 'Não foi possível salvar o bloqueio.'

async function erroDa(status: number, data?: unknown) {
  api.defaults.adapter = respondendo(status, data)
  return api.get('/qualquer').catch((erro: unknown) => erro)
}

describe('bloqueiosService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('lista os próprios bloqueios do profissional', async () => {
    const adapter = respondendo(200, [BLOQUEIO])
    api.defaults.adapter = adapter

    await expect(listarBloqueios()).resolves.toEqual([BLOQUEIO])
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/minha-agenda/bloqueios')
  })

  it('cria um bloqueio com data, horário e motivo', async () => {
    const adapter = respondendo(201, BLOQUEIO)
    api.defaults.adapter = adapter

    await expect(
      criarBloqueio({ data: '2030-10-21', horaInicio: '11:30', horaFim: '12:30', motivo: 'Almoço' }),
    ).resolves.toEqual(BLOQUEIO)
    const config = adapter.mock.calls[0][0]
    expect(config.method).toBe('post')
    expect(config.url).toBe('/minha-agenda/bloqueios')
    expect(JSON.parse(config.data)).toEqual({
      data: '2030-10-21',
      horaInicio: '11:30',
      horaFim: '12:30',
      motivo: 'Almoço',
    })
  })

  it('cria um bloqueio de dia inteiro sem horários', async () => {
    const adapter = respondendo(201, BLOQUEIO)
    api.defaults.adapter = adapter

    await criarBloqueio({ data: '2030-10-21', motivo: 'Folga' })

    expect(JSON.parse(adapter.mock.calls[0][0].data)).toEqual({ data: '2030-10-21', motivo: 'Folga' })
  })

  it('remove o bloqueio pelo id, codificado na rota', async () => {
    const adapter = respondendo(204)
    api.defaults.adapter = adapter

    await removerBloqueio('b 1/2')

    expect(adapter.mock.calls[0][0].method).toBe('delete')
    expect(adapter.mock.calls[0][0].url).toBe('/minha-agenda/bloqueios/b%201%2F2')
  })

  describe('mensagemDeErroDeBloqueio', () => {
    it('usa a mensagem da API quando ela recusa o bloqueio', async () => {
      const erro = await erroDa(409, { message: 'Este horário já está ocupado ou bloqueado.' })

      expect(mensagemDeErroDeBloqueio(erro, PADRAO)).toBe('Este horário já está ocupado ou bloqueado.')
    })

    it('avisa quando a conta ainda não está vinculada a um profissional', async () => {
      const erro = await erroDa(404)

      expect(mensagemDeErroDeBloqueio(erro, PADRAO)).toBe(
        'Sua conta ainda não está vinculada a um profissional. Peça ao gestor para cadastrar seu vínculo no estabelecimento.',
      )
    })

    it('avisa quando a conta não tem permissão', async () => {
      const erro = await erroDa(403)

      expect(mensagemDeErroDeBloqueio(erro, PADRAO)).toBe('Sua conta não tem permissão para acessar os bloqueios.')
    })

    it('usa a mensagem de conexão sem resposta do servidor', () => {
      expect(mensagemDeErroDeBloqueio(new AxiosError('Network Error'), PADRAO)).toBe(
        'Não foi possível conectar ao servidor. Tente novamente em instantes.',
      )
    })

    it('usa a mensagem padrão nos erros do servidor e fora do axios', async () => {
      const erro = await erroDa(500, { message: 'Internal server error' })

      expect(mensagemDeErroDeBloqueio(erro, PADRAO)).toBe(PADRAO)
      expect(mensagemDeErroDeBloqueio(new Error('falhou'), PADRAO)).toBe(PADRAO)
    })

    it('usa a mensagem padrão quando a API devolve uma lista de mensagens', async () => {
      const erro = await erroDa(400, { message: ['data must be a valid ISO 8601 date string'] })

      expect(mensagemDeErroDeBloqueio(erro, PADRAO)).toBe(PADRAO)
    })
  })
})
