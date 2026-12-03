import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Platform, useColorScheme } from 'react-native'
import { lerPreferencia, salvarPreferencia } from '@/services/preferencias'
import { coresClaras, coresEscuras, sombrasClaras, sombrasEscuras } from '@/styles/tema'
import { TemaContext, type PreferenciaTema } from './TemaContext'

const CHAVE_TEMA = 'agiliza.tema'
const semAssinatura = () => () => {}

export function TemaProvider({ children }: { children: ReactNode }) {
  const esquemaSistema = useColorScheme()
  const [preferencia, setPreferencia] = useState<PreferenciaTema>('sistema')
  // Na web o HTML vem do servidor no tema claro; aplicar o tema só após montar evita erro de hidratação.
  const hidratado = useSyncExternalStore(semAssinatura, () => true, () => Platform.OS !== 'web')

  useEffect(() => {
    let cancelado = false
    void lerPreferencia(CHAVE_TEMA).then((salva) => {
      if (!cancelado && (salva === 'claro' || salva === 'escuro' || salva === 'sistema')) setPreferencia(salva)
    })
    return () => {
      cancelado = true
    }
  }, [])

  const definirPreferencia = useCallback((nova: PreferenciaTema) => {
    setPreferencia(nova)
    void salvarPreferencia(CHAVE_TEMA, nova)
  }, [])

  const escuro = hidratado && (preferencia === 'sistema' ? esquemaSistema === 'dark' : preferencia === 'escuro')

  const valor = useMemo(
    () => ({
      escuro,
      cores: escuro ? coresEscuras : coresClaras,
      sombras: escuro ? sombrasEscuras : sombrasClaras,
      preferencia,
      definirPreferencia,
    }),
    [escuro, preferencia, definirPreferencia],
  )

  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>
}
