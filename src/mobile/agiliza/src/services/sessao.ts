import { jwtDecode } from 'jwt-decode'

export type Perfil = 'cliente' | 'profissional' | 'gestor'

export type UsuarioLogado = {
  email: string
  perfil: Perfil
}

type DadosToken = UsuarioLogado & {
  expiraEm: number
}

export const ROTULO_PERFIL: Record<Perfil, string> = {
  cliente: 'Cliente',
  profissional: 'Profissional',
  gestor: 'Gestor',
}

type PayloadToken = {
  email?: unknown
  role?: unknown
  exp?: unknown
}

export function decodificarToken(token: string): DadosToken | null {
  try {
    const payload = jwtDecode<PayloadToken>(token)
    const perfilValido = typeof payload.role === 'string' && payload.role in ROTULO_PERFIL
    if (typeof payload.email !== 'string' || !perfilValido || typeof payload.exp !== 'number') {
      return null
    }

    return {
      email: payload.email,
      perfil: payload.role as Perfil,
      expiraEm: payload.exp * 1000,
    }
  } catch {
    return null
  }
}

export function tokenExpirado(token: string): boolean {
  const dados = decodificarToken(token)
  return !dados || dados.expiraEm <= Date.now()
}
