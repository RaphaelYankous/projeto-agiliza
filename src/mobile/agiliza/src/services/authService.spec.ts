import { AxiosError, type AxiosResponse } from 'axios'
import { api } from './api'
import { LoginError, entrar } from './authService'

jest.mock('./api', () => ({ api: { post: jest.fn() } }))

const postMock = jest.mocked(api.post)

function erroComStatus(status: number) {
  return new AxiosError('erro', 'ERR_BAD_REQUEST', undefined, undefined, { status } as AxiosResponse)
}

describe('entrar', () => {
  beforeEach(() => {
    postMock.mockReset()
  })

  it('envia o e-mail sem espaços e a senha e devolve o token', async () => {
    postMock.mockResolvedValue({ data: { access_token: 'token-jwt' } })

    await expect(entrar('  ana@exemplo.com ', 'segredo')).resolves.toBe('token-jwt')
    expect(postMock).toHaveBeenCalledWith('/auth/login', { email: 'ana@exemplo.com', senha: 'segredo' })
  })

  it('avisa que o e-mail ou a senha estão errados quando o servidor responde 401', async () => {
    postMock.mockRejectedValue(erroComStatus(401))

    await expect(entrar('ana@exemplo.com', 'errada')).rejects.toEqual(
      new LoginError('E-mail ou senha inválidos.'),
    )
  })

  it('avisa da falta de conexão quando não há resposta', async () => {
    postMock.mockRejectedValue(new AxiosError('Network Error', 'ERR_NETWORK'))

    await expect(entrar('ana@exemplo.com', 'segredo')).rejects.toEqual(
      new LoginError('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.'),
    )
  })

  it('pede para tentar depois quando o servidor responde com outro erro', async () => {
    postMock.mockRejectedValue(erroComStatus(500))

    await expect(entrar('ana@exemplo.com', 'segredo')).rejects.toEqual(
      new LoginError('Não foi possível entrar agora. Tente novamente em instantes.'),
    )
  })
})
