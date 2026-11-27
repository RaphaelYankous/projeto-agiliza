import { respondendo } from '@/testes/api'
import { api } from './api'
import { listarMeusPontos, listarPremiosDoEstabelecimento, type PontosNoEstabelecimento } from './fidelidadeService'
import type { Premio } from './premiosService'

const PREMIOS: Premio[] = [
  { id: 'p-1', desconto: 30, pontosNecessarios: 150, servico: { id: 'srv-1', nome: 'Corte Clássico' } },
]

const adapterOriginal = api.defaults.adapter

const PONTOS: PontosNoEstabelecimento[] = [
  { id: 'est-1', nome: 'Barbearia Agiliza', foto: null, fidelidade: true, pontos: 320 },
  { id: 'est-2', nome: 'Salão Aurora', foto: 'data:image/png;base64,AAA', fidelidade: false, pontos: 0 },
]

describe('fidelidadeService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('lista os pontos do cliente em cada estabelecimento', async () => {
    const adapter = respondendo(200, PONTOS)
    api.defaults.adapter = adapter

    await expect(listarMeusPontos()).resolves.toEqual(PONTOS)
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/fidelidade/meus-pontos')
  })

  it('repassa o erro da consulta', async () => {
    api.defaults.adapter = respondendo(500)

    await expect(listarMeusPontos()).rejects.toThrow()
  })

  it('lista os prêmios do estabelecimento', async () => {
    const adapter = respondendo(200, PREMIOS)
    api.defaults.adapter = adapter

    await expect(listarPremiosDoEstabelecimento('est 1')).resolves.toEqual(PREMIOS)
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est%201/premios')
  })

  it('devolve null quando o estabelecimento está com a fidelidade desligada', async () => {
    api.defaults.adapter = respondendo(404, { message: 'Este estabelecimento não participa do programa de fidelidade.' })

    await expect(listarPremiosDoEstabelecimento('est-1')).resolves.toBeNull()
  })

  it('repassa os outros erros da consulta de prêmios', async () => {
    api.defaults.adapter = respondendo(500)

    await expect(listarPremiosDoEstabelecimento('est-1')).rejects.toThrow()
  })
})
