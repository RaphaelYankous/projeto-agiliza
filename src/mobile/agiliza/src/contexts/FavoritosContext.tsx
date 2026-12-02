import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { desfavoritar, favoritar, listarFavoritos } from '@/services/novidadesService'
import { haptics } from '@/utils/haptics'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

type FavoritosContextValue = {
  ativo: boolean
  ehFavorito: (id: string) => boolean
  alternar: (id: string) => void
  versao: number
}

const FavoritosContext = createContext<FavoritosContextValue>({
  ativo: false,
  ehFavorito: () => false,
  alternar: () => {},
  versao: 0,
})

export function useFavoritos(): FavoritosContextValue {
  return useContext(FavoritosContext)
}

/** Favoritos do cliente em memória, com atualização otimista. */
export function FavoritosProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth()
  const { mostrar } = useToast()
  const ativo = usuario?.perfil === 'cliente'
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set())
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    if (!ativo) return
    let cancelado = false
    listarFavoritos()
      .then((lista) => { if (!cancelado) setIds(new Set(lista.map((item) => item.id))) })
      .catch(() => {})
    return () => { cancelado = true }
  }, [ativo])

  const alternar = useCallback((id: string) => {
    const era = ids.has(id)
    const proximo = new Set(ids)
    if (era) proximo.delete(id)
    else proximo.add(id)
    setIds(proximo)
    haptics.toque()
    const operacao = era ? desfavoritar(id) : favoritar(id)
    operacao
      .then(() => {
        setVersao((atual) => atual + 1)
        if (!era) mostrar('Adicionado aos favoritos')
      })
      .catch(() => {
        setIds(ids)
        mostrar('Não foi possível atualizar seus favoritos.', 'erro')
      })
  }, [ids, mostrar])

  const valor = useMemo(() => ({
    ativo,
    ehFavorito: (id: string) => ativo && ids.has(id),
    alternar,
    versao,
  }), [ativo, ids, alternar, versao])

  return <FavoritosContext.Provider value={valor}>{children}</FavoritosContext.Provider>
}
