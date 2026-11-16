import { AxiosError } from 'axios'
import { respondendo } from '@/testes/api'
import { aoSessaoExpirar, api, definirToken } from './api'

describe('api', () => {
  const avisar = jest.fn()
  let cancelar: () => void

  beforeEach(() => {
    definirToken(null)
    avisar.mockReset()
    cancelar = aoSessaoExpirar(avisar)
  })

  afterEach(() => {
    cancelar()
  })

  it('envia o token no cabeçalho quando há sessão', async () => {
    const adapter = respondendo(200)
    definirToken('token-jwt')

    await api.get('/agendamentos', { adapter })

    expect(adapter.mock.calls[0][0].headers.Authorization).toBe('Bearer token-jwt')
  })

  it('não envia cabeçalho sem sessão', async () => {
    const adapter = respondendo(200)

    await api.get('/agendamentos', { adapter })

    expect(adapter.mock.calls[0][0].headers.Authorization).toBeUndefined()
  })

  it('avisa a sessão expirada num 401 de uma chamada com token', async () => {
    definirToken('token-jwt')

    await expect(api.get('/agendamentos', { adapter: respondendo(401) })).rejects.toBeInstanceOf(AxiosError)

    expect(avisar).toHaveBeenCalledTimes(1)
  })

  it('não avisa num 401 sem token', async () => {
    await expect(api.get('/agendamentos', { adapter: respondendo(401) })).rejects.toBeInstanceOf(AxiosError)

    expect(avisar).not.toHaveBeenCalled()
  })

  it('não avisa num 401 do login', async () => {
    definirToken('token-jwt')

    await expect(api.post('/auth/login', {}, { adapter: respondendo(401) })).rejects.toBeInstanceOf(AxiosError)

    expect(avisar).not.toHaveBeenCalled()
  })

  it.each([403, 500])('não avisa num erro %s', async (status) => {
    definirToken('token-jwt')

    await expect(api.get('/agendamentos', { adapter: respondendo(status) })).rejects.toBeInstanceOf(AxiosError)

    expect(avisar).not.toHaveBeenCalled()
  })

  it('para de avisar depois de cancelado', async () => {
    definirToken('token-jwt')
    cancelar()

    await expect(api.get('/agendamentos', { adapter: respondendo(401) })).rejects.toBeInstanceOf(AxiosError)

    expect(avisar).not.toHaveBeenCalled()
  })
})
