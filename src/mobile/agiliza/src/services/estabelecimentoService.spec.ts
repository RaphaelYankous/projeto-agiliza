import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  atualizarEstabelecimento,
  buscarDadosDoEstabelecimento,
  buscarMeuEstabelecimento,
  cadastrarEstabelecimento,
  enviarFotoEstabelecimento,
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

  describe('buscarDadosDoEstabelecimento', () => {
    const DADOS = {
      id: 'est-1',
      nome: 'Barbearia',
      razaoSocial: 'Barbearia LTDA',
      cnpj: '11222333000181',
      email: 'contato@barbearia.com',
      endereco: 'Rua A, 10',
      latitude: -19.92,
      longitude: -43.93,
      telefone: '31999990000',
      descricao: 'Corte e barba',
      fidelidade: true,
      redeSocial: ['https://instagram.com/barbearia'],
      horarioAbertura: '08:00:00',
      horarioFechamento: '20:00:00',
      diasFuncionamento: ['segunda', 'terca'],
      fotoAtualizadaEm: '2026-11-20T10:00:00.000Z',
      gestorId: 'ges-1',
    }

    it('devolve todos os campos do estabelecimento do gestor', async () => {
      const adapter = usarAdapter(respondendo(200, DADOS))

      await expect(buscarDadosDoEstabelecimento()).resolves.toEqual(DADOS)
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/meu')
    })

    it('devolve null quando o gestor não tem estabelecimento', async () => {
      usarAdapter(respondendo(404, { message: 'Você ainda não possui um estabelecimento cadastrado.' }))

      await expect(buscarDadosDoEstabelecimento()).resolves.toBeNull()
    })

    it('repassa os outros erros', async () => {
      usarAdapter(respondendo(500))

      await expect(buscarDadosDoEstabelecimento()).rejects.toThrow()
    })
  })

  describe('atualizarEstabelecimento', () => {
    const DADOS = {
      nome: 'Barbearia',
      razaoSocial: 'Barbearia LTDA',
      cnpj: '11222333000181',
      email: 'contato@barbearia.com',
      endereco: 'Rua A, 10',
      latitude: -19.92,
      longitude: -43.93,
      telefone: '31999990000',
      horarioAbertura: '08:00:00',
      horarioFechamento: '20:00:00',
      diasFuncionamento: ['segunda'],
      fidelidade: true,
      descricao: 'Corte e barba',
    }

    it('envia os dados por PATCH para a rota do estabelecimento', async () => {
      const adapter = usarAdapter(respondendo(200))

      await expect(atualizarEstabelecimento('est-1', DADOS)).resolves.toBeUndefined()
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est-1')
      expect(adapter.mock.calls[0][0].method).toBe('patch')
      expect(JSON.parse(adapter.mock.calls[0][0].data as string)).toEqual(DADOS)
    })

    it('marca o CNPJ como campo quando o 409 fala de CNPJ', async () => {
      usarAdapter(respondendo(409, { message: 'CNPJ já cadastrado.' }))

      await expect(atualizarEstabelecimento('est-1', DADOS)).rejects.toMatchObject({
        message: 'CNPJ já cadastrado.',
        campo: 'cnpj',
      })
    })

    it('marca o e-mail como campo quando o 409 fala de e-mail', async () => {
      usarAdapter(respondendo(409, { message: 'Este e-mail já está em uso.' }))

      await expect(atualizarEstabelecimento('est-1', DADOS)).rejects.toMatchObject({
        message: 'Este e-mail já está em uso.',
        campo: 'email',
      })
    })

    it('usa a mensagem padrão de conflito quando o 409 vem sem motivo', async () => {
      usarAdapter(respondendo(409))

      await expect(atualizarEstabelecimento('est-1', DADOS)).rejects.toMatchObject({
        message: 'O CNPJ ou e-mail informado já está cadastrado.',
        campo: undefined,
      })
    })

    it('repassa a mensagem da API nos dados recusados', async () => {
      usarAdapter(respondendo(400, { message: 'O fechamento deve ser depois da abertura.' }))

      await expect(atualizarEstabelecimento('est-1', DADOS)).rejects.toThrow(
        'O fechamento deve ser depois da abertura.',
      )
    })

    it('avisa de permissão no 403 e de estabelecimento ausente no 404', async () => {
      usarAdapter(respondendo(403))
      await expect(atualizarEstabelecimento('est-1', DADOS)).rejects.toThrow(
        'Você não tem permissão para alterar este estabelecimento.',
      )

      usarAdapter(respondendo(404))
      await expect(atualizarEstabelecimento('est-1', DADOS)).rejects.toThrow(
        'Estabelecimento não encontrado. Atualize a tela e tente novamente.',
      )
    })

    it('avisa de conexão quando a API não responde', async () => {
      usarAdapter(respondendo(500))

      await expect(atualizarEstabelecimento('est-1', DADOS)).rejects.toThrow(
        'Não foi possível salvar o estabelecimento agora. Tente novamente em instantes.',
      )
    })
  })

  describe('cadastrarEstabelecimento', () => {
    const NOVO = {
      nome: 'Barbearia Nova',
      razaoSocial: 'Barbearia Nova LTDA',
      cnpj: '11222333000181',
      email: 'nova@barbearia.com',
      endereco: 'Rua B, 20',
      latitude: -19.9,
      longitude: -43.9,
      telefone: '31988880000',
      horarioAbertura: '08:00:00',
      horarioFechamento: '20:00:00',
      diasFuncionamento: ['segunda'],
      fidelidade: false,
      descricao: 'Nova barbearia',
    }

    it('envia os dados por POST para a rota de estabelecimentos', async () => {
      const adapter = usarAdapter(respondendo(201, { id: 'est-9' }))

      await expect(cadastrarEstabelecimento(NOVO)).resolves.toEqual({ id: 'est-9' })
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos')
      expect(adapter.mock.calls[0][0].method).toBe('post')
      expect(JSON.parse(adapter.mock.calls[0][0].data as string)).toEqual(NOVO)
    })

    it('marca o CNPJ como campo quando o 409 fala de CNPJ', async () => {
      usarAdapter(respondendo(409, { message: 'CNPJ já cadastrado.' }))

      await expect(cadastrarEstabelecimento(NOVO)).rejects.toMatchObject({
        message: 'CNPJ já cadastrado.',
        campo: 'cnpj',
      })
    })

    it('repassa a mensagem da API nos dados recusados', async () => {
      usarAdapter(respondendo(400, { message: 'O fechamento deve ser depois da abertura.' }))

      await expect(cadastrarEstabelecimento(NOVO)).rejects.toThrow(
        'O fechamento deve ser depois da abertura.',
      )
    })

    it('avisa de conexão quando a API não responde', async () => {
      usarAdapter(respondendo(500))

      await expect(cadastrarEstabelecimento(NOVO)).rejects.toThrow(
        'Não foi possível cadastrar o estabelecimento agora. Tente novamente em instantes.',
      )
    })
  })

  describe('enviarFotoEstabelecimento', () => {
    it('envia a foto em multipart para a rota de foto do estabelecimento', async () => {
      const adapter = usarAdapter(respondendo(200, { fotoAtualizadaEm: '2026-11-20T10:00:00.000Z' }))

      await expect(enviarFotoEstabelecimento('est-1', { uri: 'file:///foto.jpg' })).resolves.toBeUndefined()
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est-1/foto')
      expect(adapter.mock.calls[0][0].method).toBe('patch')
      expect(adapter.mock.calls[0][0].headers['Content-Type']).toBe('multipart/form-data')
    })

    it('explica o limite de tamanho quando a API recusa a foto', async () => {
      usarAdapter(respondendo(413))

      await expect(enviarFotoEstabelecimento('est-1', { uri: 'file:///foto.jpg' })).rejects.toThrow(
        'A foto deve ter no máximo 2 MB.',
      )
    })

    it('avisa de conexão quando a API não responde', async () => {
      usarAdapter(respondendo(500))

      await expect(enviarFotoEstabelecimento('est-1', { uri: 'file:///foto.jpg' })).rejects.toThrow(
        'Não foi possível enviar a foto agora. Tente novamente em instantes.',
      )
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
