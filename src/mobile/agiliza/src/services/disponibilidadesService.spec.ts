import { AxiosError } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  criarDisponibilidade,
  criarMinhaDisponibilidade,
  listarDisponibilidades,
  listarMinhasDisponibilidades,
  mensagemDeErroDeHorario,
  removerDisponibilidade,
  removerMinhaDisponibilidade,
} from './disponibilidadesService'

const adapterOriginal = api.defaults.adapter
const SEGUNDA = { id: 'd-1', diaSemana: 1, horaInicio: '09:00:00', horaFim: '12:00:00' }
const PADRAO = 'Não foi possível adicionar o horário.'

async function erroDa(status: number, data?: unknown) {
  api.defaults.adapter = respondendo(status, data)
  return api.get('/qualquer').catch((erro: unknown) => erro)
}

describe('disponibilidadesService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('lista os horários do profissional pela rota com o id', async () => {
    const adapter = respondendo(200, [SEGUNDA])
    api.defaults.adapter = adapter

    await expect(listarDisponibilidades('p-1')).resolves.toEqual([SEGUNDA])
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/profissionais/p-1/disponibilidades')
  })

  it('cria o horário do profissional e devolve o horário salvo', async () => {
    const adapter = respondendo(201, SEGUNDA)
    api.defaults.adapter = adapter

    await expect(criarDisponibilidade('p-1', { diaSemana: 1, horaInicio: '09:00', horaFim: '12:00' })).resolves.toEqual(
      SEGUNDA,
    )
    const config = adapter.mock.calls[0][0]
    expect(config.method).toBe('post')
    expect(config.url).toBe('/profissionais/p-1/disponibilidades')
    expect(JSON.parse(config.data)).toEqual({ diaSemana: 1, horaInicio: '09:00', horaFim: '12:00' })
  })

  it('remove o horário pelo id', async () => {
    const adapter = respondendo(204)
    api.defaults.adapter = adapter

    await removerDisponibilidade('d-1')

    expect(adapter.mock.calls[0][0].method).toBe('delete')
    expect(adapter.mock.calls[0][0].url).toBe('/disponibilidades/d-1')
  })

  it('lista os próprios horários do profissional', async () => {
    const adapter = respondendo(200, [SEGUNDA])
    api.defaults.adapter = adapter

    await expect(listarMinhasDisponibilidades()).resolves.toEqual([SEGUNDA])
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/minha-agenda/disponibilidades')
  })

  it('cria o próprio horário do profissional e devolve o horário salvo', async () => {
    const adapter = respondendo(201, SEGUNDA)
    api.defaults.adapter = adapter

    await expect(criarMinhaDisponibilidade({ diaSemana: 1, horaInicio: '09:00', horaFim: '12:00' })).resolves.toEqual(
      SEGUNDA,
    )
    const config = adapter.mock.calls[0][0]
    expect(config.method).toBe('post')
    expect(config.url).toBe('/minha-agenda/disponibilidades')
    expect(JSON.parse(config.data)).toEqual({ diaSemana: 1, horaInicio: '09:00', horaFim: '12:00' })
  })

  it('remove o próprio horário pelo id, codificado na rota', async () => {
    const adapter = respondendo(204)
    api.defaults.adapter = adapter

    await removerMinhaDisponibilidade('d 1/2')

    expect(adapter.mock.calls[0][0].method).toBe('delete')
    expect(adapter.mock.calls[0][0].url).toBe('/minha-agenda/disponibilidades/d%201%2F2')
  })

  describe('mensagemDeErroDeHorario', () => {
    it('usa a mensagem da API quando ela recusa o horário', async () => {
      const erro = await erroDa(400, { message: 'O estabelecimento não funciona na segunda-feira.' })

      expect(mensagemDeErroDeHorario(erro, PADRAO)).toBe('O estabelecimento não funciona na segunda-feira.')
    })

    it('usa a mensagem da API nos outros erros 4xx', async () => {
      const erro = await erroDa(404, { message: 'Disponibilidade não encontrada' })

      expect(mensagemDeErroDeHorario(erro, PADRAO)).toBe('Disponibilidade não encontrada')
    })

    it('usa a mensagem padrão quando a API devolve uma lista de mensagens', async () => {
      const erro = await erroDa(400, { message: ['horaInicio must be a valid time'] })

      expect(mensagemDeErroDeHorario(erro, PADRAO)).toBe(PADRAO)
    })

    it('usa a mensagem padrão nos erros do servidor', async () => {
      const erro = await erroDa(500, { message: 'Internal server error' })

      expect(mensagemDeErroDeHorario(erro, PADRAO)).toBe(PADRAO)
    })

    it('usa a mensagem padrão sem conexão e em erros fora do axios', () => {
      expect(mensagemDeErroDeHorario(new AxiosError('Network Error'), PADRAO)).toBe(PADRAO)
      expect(mensagemDeErroDeHorario(new Error('falhou'), PADRAO)).toBe(PADRAO)
    })
  })
})
