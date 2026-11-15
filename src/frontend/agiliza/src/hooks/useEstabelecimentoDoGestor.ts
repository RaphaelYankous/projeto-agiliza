import { useEffect, useState } from 'react'
import { carregarMeuEstabelecimento, type EstabelecimentoGestor } from '../services/gestorService'

export type EstadoEstabelecimentoDoGestor =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'semEstabelecimento' }
  | { status: 'pronto'; estabelecimento: EstabelecimentoGestor }

export function useEstabelecimentoDoGestor(): EstadoEstabelecimentoDoGestor {
  const [estado, setEstado] = useState<EstadoEstabelecimentoDoGestor>({ status: 'carregando' })

  useEffect(() => {
    let ativo = true

    carregarMeuEstabelecimento()
      .then((estabelecimento) => {
        if (!ativo) return
        setEstado(
          estabelecimento ? { status: 'pronto', estabelecimento } : { status: 'semEstabelecimento' },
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
