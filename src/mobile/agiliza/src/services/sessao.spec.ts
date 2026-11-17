import { criarToken, tokenDoPerfil } from '@/testes/token'
import { decodificarToken, tokenExpirado } from './sessao'

describe('decodificarToken', () => {
  it.each(['cliente', 'profissional', 'gestor'])('lê o e-mail, o perfil %s e a validade', (perfil) => {
    const exp = Math.floor(Date.now() / 1000) + 3600
    const token = criarToken({ email: 'ana@exemplo.com', role: perfil, exp })

    expect(decodificarToken(token)).toEqual({ email: 'ana@exemplo.com', perfil, expiraEm: exp * 1000 })
  })

  it('lê e-mails com acentos', () => {
    expect(decodificarToken(tokenDoPerfil('cliente', 'joão@exemplo.com'))?.email).toBe('joão@exemplo.com')
  })

  it.each([
    ['perfil desconhecido', criarToken({ email: 'a@b.com', role: 'admin', exp: 1 })],
    ['sem e-mail', criarToken({ role: 'cliente', exp: 1 })],
    ['sem validade', criarToken({ email: 'a@b.com', role: 'cliente' })],
    ['texto que não é JWT', 'nao-e-um-token'],
  ])('devolve null com %s', (_, token) => {
    expect(decodificarToken(token)).toBeNull()
  })
})

describe('tokenExpirado', () => {
  const agora = Math.floor(Date.now() / 1000)

  it('é falso com um token dentro da validade', () => {
    expect(tokenExpirado(criarToken({ email: 'a@b.com', role: 'cliente', exp: agora + 60 }))).toBe(false)
  })

  it('é verdadeiro com um token vencido', () => {
    expect(tokenExpirado(criarToken({ email: 'a@b.com', role: 'cliente', exp: agora - 60 }))).toBe(true)
  })

  it('é verdadeiro com um token ilegível', () => {
    expect(tokenExpirado('nao-e-um-token')).toBe(true)
  })
})
