import { AxiosError } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  ServicoError,
  atualizarServico,
  cadastrarServico,
  excluirServico,
  listarServicos,
  type DadosServico,
  type ServicoDaLista,
} from './servicosService'

const adapterOriginal = api.defaults.adapter

const SERVICO: ServicoDaLista = {
  id: 'serv-1',
  nome: 'Corte e barba',
  preco: 7000,
  descricao: 'Corte completo + barba alinhada.',
  duracao: 50,
  pontoFidelidade: 10,
  quantidadePremios: 2,
}

const DADOS: DadosServico = {
  nome: '  Corte na régua ',
  preco: 4500,
  descricao: '  Corte com máquina. ',
  duracao: 40,
  pontoFidelidade: 8,
}

const SEM_CONEXAO = () => Promise.reject(new AxiosError('Network Error', AxiosError.ERR_NETWORK))

async function erroDoCadastro(): Promise<ServicoError> {
  return cadastrarServico('est-1', DADOS).catch((erro: ServicoError) => erro) as Promise<ServicoError>
}

describe('servicosService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  describe('listarServicos', () => {
    it('lista os serviços do estabelecimento com a quantidade de prêmios', async () => {
      const adapter = respondendo(200, [SERVICO])
      api.defaults.adapter = adapter

      await expect(listarServicos('est-1')).resolves.toEqual([SERVICO])
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est-1/servicos')
    })

    it('traduz o status 403', async () => {
      api.defaults.adapter = respondendo(403)

      await expect(listarServicos('est-1')).rejects.toThrow(
        'Você não tem permissão para acessar os serviços deste estabelecimento.',
      )
    })

    it('avisa da conexão quando não há resposta', async () => {
      api.defaults.adapter = jest.fn(SEM_CONEXAO)

      await expect(listarServicos('est-1')).rejects.toThrow(
        'Não foi possível carregar o serviço. Verifique sua conexão e tente novamente.',
      )
    })
  })

  describe('cadastrarServico', () => {
    it('envia os textos sem espaços nas pontas e devolve o serviço criado', async () => {
      const adapter = respondendo(201, { ...SERVICO, id: 'serv-9', quantidadePremios: undefined })
      api.defaults.adapter = adapter

      await expect(cadastrarServico('est-1', DADOS)).resolves.toMatchObject({ id: 'serv-9' })

      const config = adapter.mock.calls[0][0]
      expect(config.method).toBe('post')
      expect(config.url).toBe('/estabelecimentos/est-1/servicos')
      expect(JSON.parse(config.data)).toEqual({
        nome: 'Corte na régua',
        preco: 4500,
        descricao: 'Corte com máquina.',
        duracao: 40,
        pontoFidelidade: 8,
      })
    })

    it.each([
      [403, {}, 'Você não tem permissão para cadastrar serviços neste estabelecimento.'],
      [404, {}, 'Estabelecimento não encontrado. Atualize a tela e tente novamente.'],
      [400, { message: ['nome should not be empty'] }, 'nome should not be empty'],
      [500, {}, 'Não foi possível cadastrar o serviço agora. Tente novamente em instantes.'],
    ])('traduz o status %i', async (status, dados, mensagem) => {
      api.defaults.adapter = respondendo(status, dados)

      const erro = await erroDoCadastro()

      expect(erro).toBeInstanceOf(ServicoError)
      expect(erro.message).toBe(mensagem)
    })

    it('avisa da conexão quando não há resposta', async () => {
      api.defaults.adapter = jest.fn(SEM_CONEXAO)

      const erro = await erroDoCadastro()

      expect(erro.message).toBe('Não foi possível cadastrar o serviço. Verifique sua conexão e tente novamente.')
    })
  })

  describe('atualizarServico', () => {
    it('envia os textos sem espaços nas pontas pela rota do serviço', async () => {
      const adapter = respondendo(200)
      api.defaults.adapter = adapter

      await atualizarServico('est-1', 'serv-1', DADOS)

      const config = adapter.mock.calls[0][0]
      expect(config.method).toBe('patch')
      expect(config.url).toBe('/estabelecimentos/est-1/servicos/serv-1')
      expect(JSON.parse(config.data)).toEqual({
        nome: 'Corte na régua',
        preco: 4500,
        descricao: 'Corte com máquina.',
        duracao: 40,
        pontoFidelidade: 8,
      })
    })

    it.each([
      [404, 'Serviço não encontrado. Atualize a tela e tente novamente.'],
      [403, 'Você não tem permissão para acessar os serviços deste estabelecimento.'],
      [500, 'Não foi possível salvar o serviço agora. Tente novamente em instantes.'],
    ])('traduz o status %i', async (status, mensagem) => {
      api.defaults.adapter = respondendo(status)

      await expect(atualizarServico('est-1', 'serv-1', DADOS)).rejects.toThrow(mensagem)
    })

    it('avisa da conexão quando não há resposta', async () => {
      api.defaults.adapter = jest.fn(SEM_CONEXAO)

      await expect(atualizarServico('est-1', 'serv-1', DADOS)).rejects.toThrow(
        'Não foi possível salvar o serviço. Verifique sua conexão e tente novamente.',
      )
    })
  })

  describe('excluirServico', () => {
    it('exclui o serviço pela rota do estabelecimento', async () => {
      const adapter = respondendo(204)
      api.defaults.adapter = adapter

      await expect(excluirServico('est-1', 'serv-1')).resolves.toBeUndefined()
      expect(adapter.mock.calls[0][0].method).toBe('delete')
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est-1/servicos/serv-1')
    })

    it('usa a mensagem da API quando a exclusão é recusada por agendamentos', async () => {
      const mensagem = 'O serviço tem agendamentos vinculados. Cancele ou conclua esses agendamentos antes de excluir.'
      api.defaults.adapter = respondendo(409, { message: mensagem })

      await expect(excluirServico('est-1', 'serv-1')).rejects.toThrow(new ServicoError(mensagem))
    })

    it('avisa que não é possível excluir quando o 409 vem sem mensagem', async () => {
      api.defaults.adapter = respondendo(409)

      await expect(excluirServico('est-1', 'serv-1')).rejects.toThrow(
        new ServicoError('Não é possível excluir este serviço agora.'),
      )
    })

    it.each([
      [404, 'Serviço não encontrado. Atualize a tela e tente novamente.'],
      [500, 'Não foi possível excluir o serviço agora. Tente novamente em instantes.'],
    ])('traduz o status %i', async (status, mensagem) => {
      api.defaults.adapter = respondendo(status)

      await expect(excluirServico('est-1', 'serv-1')).rejects.toThrow(new ServicoError(mensagem))
    })

    it('avisa da conexão quando não há resposta', async () => {
      api.defaults.adapter = jest.fn(SEM_CONEXAO)

      await expect(excluirServico('est-1', 'serv-1')).rejects.toThrow(
        'Não foi possível excluir o serviço. Verifique sua conexão e tente novamente.',
      )
    })
  })
})
