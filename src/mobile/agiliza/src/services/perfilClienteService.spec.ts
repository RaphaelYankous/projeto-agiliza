import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  ClienteError,
  atualizarMeusDados,
  buscarMeusDados,
  consultarFoto,
  consultarPerfil,
  type DadosEdicaoCliente,
} from './perfilClienteService'

type Adapter = jest.Mock<Promise<AxiosResponse>, [InternalAxiosRequestConfig]>

const PERFIL = { id: 'cli-1', nome: 'Camila', sobrenome: 'Ferreira', email: 'camila@email.com' }
const CLIENTE_DA_API = {
  id: 'cli-1',
  usuarioId: 'usr-1',
  usuario: {
    id: 'usr-1',
    nome: 'Camila',
    sobrenome: 'Ferreira',
    email: 'camila@email.com',
    cpf: '52998224725',
    telefone: '31988881001',
  },
}
const DADOS: DadosEdicaoCliente = {
  nome: '  Camila ',
  sobrenome: ' Ferreira  ',
  email: ' camila.nova@email.com ',
  telefone: '(31) 98888-1001',
}

const adapterOriginal = api.defaults.adapter

function usarAdapter(adapter: Adapter) {
  api.defaults.adapter = adapter
  return adapter
}

function requisicao(adapter: Adapter, indice = 0): InternalAxiosRequestConfig {
  return adapter.mock.calls[indice][0]
}

function semConexao(): Adapter {
  return jest.fn((config: InternalAxiosRequestConfig) =>
    Promise.reject(new AxiosError('Network Error', AxiosError.ERR_NETWORK, config)),
  )
}

function porEndereco(respostas: Record<string, Adapter>): Adapter {
  return jest.fn((config: InternalAxiosRequestConfig) => respostas[config.url!](config))
}

describe('perfilClienteService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  describe('consultarPerfil', () => {
    it('busca o perfil do cliente logado', async () => {
      const adapter = usarAdapter(respondendo(200, PERFIL))

      await expect(consultarPerfil()).resolves.toEqual(PERFIL)
      expect(requisicao(adapter).method).toBe('get')
      expect(requisicao(adapter).url).toBe('/meu-perfil-cliente')
    })

    it('repassa a falha', async () => {
      usarAdapter(respondendo(500))

      await expect(consultarPerfil()).rejects.toBeInstanceOf(AxiosError)
    })
  })

  describe('consultarFoto', () => {
    it.each([['data:image/jpeg;base64,AAA'], [null]])('devolve a foto do usuário logado (%s)', async (foto) => {
      const adapter = usarAdapter(respondendo(200, { foto }))

      await expect(consultarFoto()).resolves.toBe(foto)
      expect(requisicao(adapter).url).toBe('/usuarios/me/foto')
    })
  })

  describe('buscarMeusDados', () => {
    it('descobre o id pelo perfil e devolve os dados completos do cliente', async () => {
      const adapter = usarAdapter(
        porEndereco({
          '/meu-perfil-cliente': respondendo(200, PERFIL),
          '/clientes/cli-1': respondendo(200, CLIENTE_DA_API),
        }),
      )

      await expect(buscarMeusDados()).resolves.toEqual({
        id: 'cli-1',
        nome: 'Camila',
        sobrenome: 'Ferreira',
        email: 'camila@email.com',
        cpf: '52998224725',
        telefone: '31988881001',
      })
      expect(requisicao(adapter, 1).method).toBe('get')
    })

    it.each([
      [403, 'Você só pode acessar e alterar os seus próprios dados.'],
      [404, 'Cadastro de cliente não encontrado.'],
      [500, 'Não foi possível carregar seus dados agora. Tente novamente em instantes.'],
    ])('traduz a resposta %i', async (status, mensagem) => {
      usarAdapter(
        porEndereco({
          '/meu-perfil-cliente': respondendo(200, PERFIL),
          '/clientes/cli-1': respondendo(status, { message: 'detalhe interno' }),
        }),
      )

      await expect(buscarMeusDados()).rejects.toMatchObject({ message: mensagem, campo: undefined })
    })

    it('avisa da falta de conexão, inclusive quando o perfil não responde', async () => {
      usarAdapter(semConexao())

      const erro = buscarMeusDados()

      await expect(erro).rejects.toBeInstanceOf(ClienteError)
      await expect(erro).rejects.toMatchObject({
        message: 'Não foi possível carregar seus dados. Verifique sua conexão e tente novamente.',
      })
    })
  })

  describe('atualizarMeusDados', () => {
    it('envia um formulário multipart com os textos sem espaços nas pontas e o telefone só com dígitos', async () => {
      const adapter = usarAdapter(respondendo(200))

      await atualizarMeusDados('cli-1', DADOS)

      const { method, url, data, headers } = requisicao(adapter)
      expect(method).toBe('patch')
      expect(url).toBe('/clientes/cli-1')
      expect(headers['Content-Type']).toBe('multipart/form-data')
      expect(Object.fromEntries((data as FormData).entries())).toEqual({
        nome: 'Camila',
        sobrenome: 'Ferreira',
        email: 'camila.nova@email.com',
        telefone: '31988881001',
      })
    })

    it('acrescenta a foto ao formulário no formato do aparelho', async () => {
      const acrescentar = jest.spyOn(FormData.prototype, 'append')
      usarAdapter(respondendo(200))

      await atualizarMeusDados('cli-1', { ...DADOS, foto: { uri: 'file:///nova.jpg' } })

      expect(acrescentar).toHaveBeenCalledWith('foto', { uri: 'file:///nova.jpg', name: 'foto.jpg', type: 'image/jpeg' })
      acrescentar.mockRestore()
    })

    it('não envia a parte "foto" sem foto nova', async () => {
      const adapter = usarAdapter(respondendo(200))

      await atualizarMeusDados('cli-1', DADOS)

      expect((requisicao(adapter).data as FormData).has('foto')).toBe(false)
    })

    it('marca o e-mail já usado como erro do campo e-mail', async () => {
      usarAdapter(respondendo(409, { message: 'Email já em uso por outro usuário.' }))

      await expect(atualizarMeusDados('cli-1', DADOS)).rejects.toMatchObject({
        message: 'Este e-mail já está em uso por outro usuário.',
        campo: 'email',
      })
    })

    it.each([['A foto deve ser um arquivo JPG, PNG ou WebP válido.'], ['A foto deve ter no máximo 2 MB.']])(
      'marca a recusa da foto como erro do campo foto: %s',
      async (mensagem) => {
        usarAdapter(respondendo(400, { message: mensagem }))

        await expect(atualizarMeusDados('cli-1', DADOS)).rejects.toMatchObject({ message: mensagem, campo: 'foto' })
      },
    )

    it.each([
      [400, { message: ['email must be an email'] }, 'email must be an email'],
      [400, {}, 'Alguns dados foram recusados pelo servidor. Revise os campos e tente novamente.'],
      [403, {}, 'Você só pode acessar e alterar os seus próprios dados.'],
      [404, {}, 'Cadastro de cliente não encontrado.'],
      [500, {}, 'Não foi possível salvar seus dados agora. Tente novamente em instantes.'],
    ])('traduz a resposta %i sem marcar campo', async (status, corpo, mensagem) => {
      usarAdapter(respondendo(status, corpo))

      await expect(atualizarMeusDados('cli-1', DADOS)).rejects.toMatchObject({ message: mensagem, campo: undefined })
    })

    it('avisa da falta de conexão', async () => {
      usarAdapter(semConexao())

      await expect(atualizarMeusDados('cli-1', DADOS)).rejects.toMatchObject({
        message: 'Não foi possível salvar seus dados. Verifique sua conexão e tente novamente.',
      })
    })
  })
})
