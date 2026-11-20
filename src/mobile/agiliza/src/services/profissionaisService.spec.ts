import { respondendo } from '@/testes/api'
import { api } from './api'
import { listarProfissionais, type ProfissionalDaLista } from './profissionaisService'

const adapterOriginal = api.defaults.adapter

const PROFISSIONAL: ProfissionalDaLista = {
  id: 'prof-1',
  nome: 'Carla',
  sobrenome: 'Mendes',
  email: 'carla.mendes@email.com',
  foto: null,
  servicos: [{ id: 'srv-1', nome: 'Corte feminino' }],
  temHorarios: true,
}

describe('profissionaisService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  describe('listarProfissionais', () => {
    it('lista os profissionais do estabelecimento', async () => {
      const adapter = respondendo(200, [PROFISSIONAL])
      api.defaults.adapter = adapter

      await expect(listarProfissionais('est-1')).resolves.toEqual([PROFISSIONAL])
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est-1/profissionais')
    })

    it('repassa os erros', async () => {
      api.defaults.adapter = respondendo(500)

      await expect(listarProfissionais('est-1')).rejects.toThrow()
    })
  })
})
