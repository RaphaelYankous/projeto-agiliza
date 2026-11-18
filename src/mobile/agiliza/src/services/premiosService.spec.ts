import { respondendo } from '@/testes/api'
import { api } from './api'
import { listarPremios } from './premiosService'

const adapterOriginal = api.defaults.adapter

describe('premiosService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('lista os prêmios do estabelecimento do gestor', async () => {
    const premios = [
      { id: 'p-1', desconto: 20, pontosNecessarios: 150, servico: { id: 'srv-1', nome: 'Corte Clássico' } },
    ]
    const adapter = respondendo(200, premios)
    api.defaults.adapter = adapter

    await expect(listarPremios()).resolves.toEqual(premios)
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/meu/premios')
  })
})
