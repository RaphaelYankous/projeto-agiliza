import { useCallback, useRef, type RefObject } from 'react'
import type { LayoutChangeEvent } from 'react-native'

type Rolagem = { scrollTo: (posicao: { y: number }) => void }

export function useRolagemAteErro<Campo extends string>(rolagemRef: RefObject<Rolagem | null>) {
  const posicoes = useRef<Partial<Record<Campo, number>>>({})

  const registrar = useCallback(
    (...campos: Campo[]) =>
      (evento: LayoutChangeEvent) => {
        for (const campo of campos) posicoes.current[campo] = evento.nativeEvent.layout.y
      },
    [],
  )

  const rolarAte = useCallback(
    (erros: Partial<Record<Campo, string | undefined>>, ordem: readonly Campo[]) => {
      const primeiro = ordem.find((campo) => erros[campo])
      const y = primeiro === undefined ? undefined : posicoes.current[primeiro]
      if (y !== undefined) rolagemRef.current?.scrollTo({ y })
    },
    [rolagemRef],
  )

  return { registrar, rolarAte }
}
