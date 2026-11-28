import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  buscarMeuEstabelecimento,
  listarServicos,
  listarServicosPublicos,
  urlFotoEstabelecimento,
} from './estabelecimentoService'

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
    it('busca o estabelecimento do gestor e devolve a identificação, o contato, a fidelidade e o funcionamento', async () => {
      const adapter = usarAdapter(
        respondendo(200, {
          id: 'est-1',
          nome: 'Barbearia',
          razaoSocial: 'Barbearia LTDA',
          endereco: 'Rua A, 10',
          telefone: '31999990000',
          fidelidade: true,
          horarioAbertura: '08:00:00',
          horarioFechamento: '20:00:00',
        }),
      )

      await expect(buscarMeuEstabelecimento()).resolves.toEqual({
        id: 'est-1',
        fidelidade: true,
        nome: 'Barbearia',
        endereco: 'Rua A, 10',
        telefone: '31999990000',
        horarioAbertura: '08:00:00',
        horarioFechamento: '20:00:00',
      })
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/meu')
    })

    it('devolve o funcionamento como null quando o estabelecimento não tem horário cadastrado', async () => {
      usarAdapter(respondendo(200, { id: 'est-1', fidelidade: false, horarioAbertura: null }))

      await expect(buscarMeuEstabelecimento()).resolves.toEqual({
        id: 'est-1',
        fidelidade: false,
        horarioAbertura: null,
        horarioFechamento: null,
      })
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

  describe('listarServicosPublicos', () => {
    it('lista os serviços públicos do estabelecimento com id, nome, preço e duração', async () => {
      const adapter = usarAdapter(
        respondendo(200, [{ id: 'srv-1', nome: 'Corte Clássico', preco: 4500, duracao: 30, descricao: 'Corte', estabelecimentoId: 'est-1' }]),
      )

      await expect(listarServicosPublicos('est-1')).resolves.toEqual([
        { id: 'srv-1', nome: 'Corte Clássico', preco: 4500, duracao: 30 },
      ])
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est-1/servicos/publicos')
    })
  })

  describe('urlFotoEstabelecimento', () => {
    it('devolve null quando o estabelecimento não tem foto', () => {
      expect(urlFotoEstabelecimento('est-1', null)).toBeNull()
      expect(urlFotoEstabelecimento('est-1')).toBeNull()
    })

    it('monta a URL da foto com a versão da última atualização', () => {
      const atualizadaEm = '2026-11-20T10:00:00.000Z'

      expect(urlFotoEstabelecimento('est-1', atualizadaEm)).toBe(
        `${api.defaults.baseURL}/estabelecimentos/est-1/foto?v=${new Date(atualizadaEm).getTime()}`,
      )
    })

    it('muda a URL quando a foto é atualizada', () => {
      expect(urlFotoEstabelecimento('est-1', '2026-11-20T10:00:00.000Z')).not.toBe(
        urlFotoEstabelecimento('est-1', '2026-11-21T10:00:00.000Z'),
      )
    })
  })
})
