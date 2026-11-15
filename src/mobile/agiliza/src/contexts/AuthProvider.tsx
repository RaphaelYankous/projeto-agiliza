import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { decodificarToken, type UsuarioLogado } from '@/services/sessao'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null)

  const entrar = useCallback((token: string) => {
    const dados = decodificarToken(token)
    if (!dados) return false
    setUsuario({ email: dados.email, perfil: dados.perfil })
    return true
  }, [])

  const sair = useCallback(() => {
    setUsuario(null)
  }, [])

  const valor = useMemo<AuthContextValue>(() => ({ usuario, entrar, sair }), [usuario, entrar, sair])

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
