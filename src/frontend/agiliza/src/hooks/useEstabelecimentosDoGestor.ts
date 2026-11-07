import { useEffect, useState } from 'react'
import {
  listarEstabelecimentosDoGestor,
  type EstabelecimentoDoGestor,
} from '../services/profissionaisService'

export type EstadoEstabelecimentosDoGestor =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'semEstabelecimento' }
  | { status: 'pronto'; estabelecimentos: EstabelecimentoDoGestor[] }

export function useEstabelecimentosDoGestor(): EstadoEstabelecimentosDoGestor {
  const [estado, setEstado] = useState<EstadoEstabelecimentosDoGestor>({ status: 'carregando' })

  useEffect(() => {
    let ativo = true

    listarEstabelecimentosDoGestor()
      .then((estabelecimentos) => {
        if (!ativo) return
        setEstado(
          estabelecimentos.length > 0
            ? { status: 'pronto', estabelecimentos }
            : { status: 'semEstabelecimento' },
        )
      })
      .catch(() => {
        if (ativo) setEstado({ status: 'erro' })
      })

    return () => {
      ativo = false
    }
  }, [])

  return estado
}
