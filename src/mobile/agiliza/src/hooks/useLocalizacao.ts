import { useCallback, useEffect, useState } from 'react'
import * as Location from 'expo-location'

export type Posicao = {
  latitude: number
  longitude: number
}

export const LIMITE_POSICAO_MS = 10_000

export type ResultadoSolicitacao = 'obtida' | 'recusada' | 'bloqueada' | 'falhou'
export type ModoSolicitacao = 'pedir' | 'consultar'

async function permissaoConcedida(): Promise<boolean> {
  const atual = await Location.getForegroundPermissionsAsync()
  if (atual.status !== Location.PermissionStatus.UNDETERMINED) return atual.granted
  const resposta = await Location.requestForegroundPermissionsAsync()
  return resposta.granted
}

async function posicaoComLimite(): Promise<Posicao | null> {
  let temporizador: ReturnType<typeof setTimeout> | undefined
  const limite = new Promise<null>((resolve) => {
    temporizador = setTimeout(() => resolve(null), LIMITE_POSICAO_MS)
  })
  const posicao = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }).then(
    ({ coords }) => ({ latitude: coords.latitude, longitude: coords.longitude }),
  )
  try {
    return await Promise.race([posicao, limite])
  } finally {
    clearTimeout(temporizador)
  }
}

async function solicitarPosicao(
  modo: ModoSolicitacao,
  aoConceder?: () => void,
): Promise<{ resultado: ResultadoSolicitacao; posicao: Posicao | null }> {
  try {
    let permissao = await Location.getForegroundPermissionsAsync()
    if (!permissao.granted) {
      if (modo === 'consultar') return { resultado: 'recusada', posicao: null }
      if (!permissao.canAskAgain) return { resultado: 'bloqueada', posicao: null }
      permissao = await Location.requestForegroundPermissionsAsync()
      if (!permissao.granted) return { resultado: 'recusada', posicao: null }
    }
    aoConceder?.()
    const posicao = await posicaoComLimite()
    return { resultado: posicao ? 'obtida' : 'falhou', posicao }
  } catch {
    return { resultado: 'falhou', posicao: null }
  }
}

async function obterPosicao(): Promise<Posicao | null> {
  try {
    if (!(await permissaoConcedida())) return null
    return await posicaoComLimite()
  } catch {
    return null
  }
}

export function useLocalizacao() {
  const [carregando, setCarregando] = useState(true)
  const [posicao, setPosicao] = useState<Posicao | null>(null)

  useEffect(() => {
    let ativo = true
    void obterPosicao().then((obtida) => {
      if (!ativo) return
      setPosicao(obtida)
      setCarregando(false)
    })
    return () => {
      ativo = false
    }
  }, [])

  const solicitar = useCallback(async (modo: ModoSolicitacao, aoConceder?: () => void) => {
    const { resultado, posicao: obtida } = await solicitarPosicao(modo, aoConceder)
    if (obtida) setPosicao(obtida)
    return resultado
  }, [])

  return { carregando, posicao, solicitar }
}
