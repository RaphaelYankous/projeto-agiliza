import { respondendo } from '@/testes/api'
import { api } from './api'
import { buscarMeuFuncionamento } from './perfilProfissionalService'

const adapterOriginal = api.defaults.adapter
const PERFIL = {
  nome: 'Carla',
  sobrenome: 'Mendes',
  estabelecimento: 'Barbearia Silva',
  horarioAbertura: '08:00:00',
  horarioFechamento: '19:00:00',
}

describe('perfilProfissionalService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('devolve o funcionamento do estabelecimento pelo perfil do profissional', async () => {
    const adapter = respondendo(200, PERFIL)
    api.defaults.adapter = adapter

    await expect(buscarMeuFuncionamento()).resolves.toEqual({
      horarioAbertura: '08:00:00',
      horarioFechamento: '19:00:00',
    })
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/meu-perfil-profissional')
  })

  it.each([
    ['sem abertura', { ...PERFIL, horarioAbertura: null }],
    ['sem fechamento', { ...PERFIL, horarioFechamento: null }],
  ])('não devolve funcionamento %s', async (_caso, perfil) => {
    api.defaults.adapter = respondendo(200, perfil)

    await expect(buscarMeuFuncionamento()).resolves.toBeUndefined()
  })

  it('propaga a falha da API', async () => {
    api.defaults.adapter = respondendo(500, { message: 'Internal server error' })

    await expect(buscarMeuFuncionamento()).rejects.toThrow()
  })
})
