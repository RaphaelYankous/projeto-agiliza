import { respondendo } from '@/testes/api'
import { api } from './api'
import { PremioRepetidoError, atualizarPremio, criarPremio, excluirPremio, listarPremios } from './premiosService'

const adapterOriginal = api.defaults.adapter
const DADOS = { servicoId: 'srv-1', desconto: 20, pontosNecessarios: 150 }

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

  it('cria um prêmio no estabelecimento do gestor', async () => {
    const adapter = respondendo(201)
    api.defaults.adapter = adapter

    await criarPremio(DADOS)

    const config = adapter.mock.calls[0][0]
    expect(config.method).toBe('post')
    expect(config.url).toBe('/estabelecimentos/meu/premios')
    expect(JSON.parse(config.data)).toEqual(DADOS)
  })

  it('atualiza o prêmio pelo id', async () => {
    const adapter = respondendo(200)
    api.defaults.adapter = adapter

    await atualizarPremio('p-1', DADOS)

    const config = adapter.mock.calls[0][0]
    expect(config.method).toBe('patch')
    expect(config.url).toBe('/estabelecimentos/meu/premios/p-1')
    expect(JSON.parse(config.data)).toEqual(DADOS)
  })

  it('transforma o 409 em PremioRepetidoError', async () => {
    api.defaults.adapter = respondendo(409, { message: 'Já existe um prêmio com este desconto para este serviço.' })

    await expect(criarPremio(DADOS)).rejects.toBeInstanceOf(PremioRepetidoError)
    await expect(atualizarPremio('p-1', DADOS)).rejects.toBeInstanceOf(PremioRepetidoError)
  })

  it('relança os outros erros', async () => {
    api.defaults.adapter = respondendo(500)

    const erro = await criarPremio(DADOS).catch((e: unknown) => e)
    expect(erro).not.toBeInstanceOf(PremioRepetidoError)
    expect(erro).toBeInstanceOf(Error)
  })

  it('exclui o prêmio pelo id', async () => {
    const adapter = respondendo(204)
    api.defaults.adapter = adapter

    await excluirPremio('p-1')

    const config = adapter.mock.calls[0][0]
    expect(config.method).toBe('delete')
    expect(config.url).toBe('/estabelecimentos/meu/premios/p-1')
  })

  it('relança o erro da exclusão', async () => {
    api.defaults.adapter = respondendo(500)

    await expect(excluirPremio('p-1')).rejects.toBeInstanceOf(Error)
  })
})
