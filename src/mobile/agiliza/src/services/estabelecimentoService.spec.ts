import { respondendo } from '@/testes/api'
import { api } from './api'
import { buscarMeuEstabelecimento, listarServicos } from './estabelecimentoService'

const adapterOriginal = api.defaults.adapter

function usarAdapter(adapter: ReturnType<typeof respondendo>) {
  api.defaults.adapter = adapter
  return adapter
}

describe('estabelecimentoService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  describe('buscarMeuEstabelecimento', () => {
    it('busca o estabelecimento do gestor e devolve o id e a fidelidade', async () => {
      const adapter = usarAdapter(respondendo(200, { id: 'est-1', nome: 'Barbearia', fidelidade: true }))

      await expect(buscarMeuEstabelecimento()).resolves.toEqual({ id: 'est-1', fidelidade: true })
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/meu')
    })

    it('devolve null quando o gestor não tem estabelecimento', async () => {
      usarAdapter(respondendo(404, { message: 'Você ainda não possui um estabelecimento cadastrado.' }))

      await expect(buscarMeuEstabelecimento()).resolves.toBeNull()
    })

    it('repassa os outros erros', async () => {
      usarAdapter(respondendo(500))

      await expect(buscarMeuEstabelecimento()).rejects.toThrow()
    })
  })

  describe('listarServicos', () => {
    it('lista os serviços do estabelecimento com id, nome e preço', async () => {
      const adapter = usarAdapter(
        respondendo(200, [{ id: 'srv-1', nome: 'Corte Clássico', preco: 4500, duracao: 30, descricao: 'Corte' }]),
      )

      await expect(listarServicos('est-1')).resolves.toEqual([{ id: 'srv-1', nome: 'Corte Clássico', preco: 4500 }])
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est-1/servicos')
    })
  })
})
