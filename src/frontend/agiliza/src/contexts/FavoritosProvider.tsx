import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { avisar } from '../services/aviso'
import { desfavoritar, favoritar, listarFavoritos } from '../services/favoritosService'
import { useAuth } from './AuthContext'
import { FavoritosContext } from './FavoritosContext'

/** Mantém os favoritos do cliente em memória, com atualização otimista. */
export function FavoritosProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth()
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

  const alternar = useCallback(async (estabelecimentoId: string) => {
    const era = ids.has(estabelecimentoId)
    const proximo = new Set(ids)
    if (era) proximo.delete(estabelecimentoId)
    else proximo.add(estabelecimentoId)
    setIds(proximo)
    try {
      if (era) await desfavoritar(estabelecimentoId)
      else await favoritar(estabelecimentoId)
      setVersao((atual) => atual + 1)
      if (!era) avisar.sucesso('Adicionado aos favoritos')
    } catch {
      setIds(ids)
      avisar.erro('Não foi possível atualizar seus favoritos.')
    }
  }, [ids])

  const valor = useMemo(() => ({
    ativo,
    ids: ativo ? ids : new Set<string>(),
    ehFavorito: (id: string) => ativo && ids.has(id),
    alternar,
    versao,
  }), [ativo, ids, alternar, versao])

  return <FavoritosContext.Provider value={valor}>{children}</FavoritosContext.Provider>
}
