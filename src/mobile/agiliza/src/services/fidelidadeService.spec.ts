import { respondendo } from '@/testes/api'
import { api } from './api'
import { listarMeusPontos, type PontosNoEstabelecimento } from './fidelidadeService'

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
})
