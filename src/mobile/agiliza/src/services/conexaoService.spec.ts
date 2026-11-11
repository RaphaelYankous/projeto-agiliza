import { AxiosError, type AxiosResponse } from 'axios'
import { api } from './api'
import { verificarConexao } from './conexaoService'

jest.mock('./api', () => ({
  api: { get: jest.fn(), defaults: { baseURL: 'http://192.168.0.10:3000/api' } },
}))

const getMock = jest.mocked(api.get)

function erroComStatus(status: number) {
  return new AxiosError('erro', 'ERR_BAD_REQUEST', undefined, undefined, { status } as AxiosResponse)
}

describe('verificarConexao', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('chama a busca de estabelecimentos', async () => {
    getMock.mockRejectedValue(erroComStatus(401))

    await verificarConexao()

    expect(getMock).toHaveBeenCalledWith('/estabelecimentos/busca')
  })

  it('considera conectado quando o servidor responde 401', async () => {
    getMock.mockRejectedValue(erroComStatus(401))

    await expect(verificarConexao()).resolves.toBe('conectado')
  })

  it('considera conectado quando o servidor responde com outro erro', async () => {
    getMock.mockRejectedValue(erroComStatus(500))

    await expect(verificarConexao()).resolves.toBe('conectado')
  })

  it('considera conectado quando o servidor responde 200', async () => {
    getMock.mockResolvedValue({ status: 200, data: [] })

    await expect(verificarConexao()).resolves.toBe('conectado')
  })

  it('aponta endereço incorreto quando o servidor responde 404', async () => {
    getMock.mockRejectedValue(erroComStatus(404))

    await expect(verificarConexao()).resolves.toBe('endereco-incorreto')
  })

  it('aponta sem conexão quando não há resposta', async () => {
    getMock.mockRejectedValue(new AxiosError('Network Error', 'ERR_NETWORK'))

    await expect(verificarConexao()).resolves.toBe('sem-conexao')
  })

  it('aponta sem conexão quando o tempo de espera acaba', async () => {
    getMock.mockRejectedValue(new AxiosError('timeout of 15000ms exceeded', 'ECONNABORTED'))

    await expect(verificarConexao()).resolves.toBe('sem-conexao')
  })
})
