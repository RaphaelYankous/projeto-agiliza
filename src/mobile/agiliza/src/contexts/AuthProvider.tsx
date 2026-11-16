import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'
import { aoSessaoExpirar, definirToken } from '@/services/api'
import { lerToken, removerToken, salvarToken } from '@/services/armazenamentoToken'
import { decodificarToken, tokenExpirado, type UsuarioLogado } from '@/services/sessao'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [sessaoExpirada, setSessaoExpirada] = useState(false)
  const tokenRef = useRef<string | null>(null)

  const ativarSessao = useCallback((token: string) => {
    const dados = decodificarToken(token)
    if (!dados) return false
    tokenRef.current = token
    definirToken(token)
    setUsuario({ email: dados.email, perfil: dados.perfil })
    setSessaoExpirada(false)
    return true
  }, [])

  const encerrarSessao = useCallback(() => {
    tokenRef.current = null
    definirToken(null)
    setUsuario(null)
  }, [])

  const expirarSessao = useCallback(() => {
    if (!tokenRef.current) return
    encerrarSessao()
    setSessaoExpirada(true)
    void removerToken()
  }, [encerrarSessao])

  useEffect(() => {
    let ativo = true
    lerToken().then((token) => {
      if (!ativo) return
      if (token && tokenExpirado(token)) {
        setSessaoExpirada(true)
        void removerToken()
      } else if (token) {
        ativarSessao(token)
      }
      setCarregando(false)
    })
    return () => {
      ativo = false
    }
  }, [ativarSessao])

  useEffect(() => aoSessaoExpirar(expirarSessao), [expirarSessao])

  useEffect(() => {
    const assinatura = AppState.addEventListener('change', (estado) => {
      if (estado === 'active' && tokenRef.current && tokenExpirado(tokenRef.current)) expirarSessao()
    })
    return () => assinatura.remove()
  }, [expirarSessao])

  const entrar = useCallback(
    async (token: string) => {
      if (!decodificarToken(token)) return false
      await salvarToken(token)
      return ativarSessao(token)
    },
    [ativarSessao],
  )

  const sair = useCallback(async () => {
    await removerToken()
    encerrarSessao()
  }, [encerrarSessao])

  const valor = useMemo<AuthContextValue>(
    () => ({ usuario, carregando, sessaoExpirada, entrar, sair }),
    [usuario, carregando, sessaoExpirada, entrar, sair],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
