import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { TemaContext, type PreferenciaTema, type TemaAplicado } from './TemaContext'

export const CHAVE_TEMA = 'agiliza.tema'

function lerPreferencia(): PreferenciaTema {
  try {
    const salvo = localStorage.getItem(CHAVE_TEMA)
    if (salvo === 'claro' || salvo === 'escuro' || salvo === 'sistema') return salvo
  } catch {
    // localStorage indisponível (modo privado): segue o sistema.
  }
  return 'sistema'
}

function sistemaEscuro(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function TemaProvider({ children }: { children: ReactNode }) {
  const [preferencia, setPreferencia] = useState<PreferenciaTema>(lerPreferencia)
  const [escuroNoSistema, setEscuroNoSistema] = useState(sistemaEscuro)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const consulta = window.matchMedia('(prefers-color-scheme: dark)')
    const aoMudar = (evento: MediaQueryListEvent) => setEscuroNoSistema(evento.matches)
    consulta.addEventListener('change', aoMudar)
    return () => consulta.removeEventListener('change', aoMudar)
  }, [])

  const tema: TemaAplicado = preferencia === 'sistema' ? (escuroNoSistema ? 'escuro' : 'claro') : preferencia

  useEffect(() => {
    const raiz = document.documentElement
    raiz.classList.add('trocando-tema')
    raiz.dataset.theme = tema === 'escuro' ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'escuro' ? '#051a21' : '#072f3b')
    const tempo = window.setTimeout(() => raiz.classList.remove('trocando-tema'), 260)
    return () => window.clearTimeout(tempo)
  }, [tema])

  const definirPreferencia = useCallback((nova: PreferenciaTema) => {
    setPreferencia(nova)
    try {
      localStorage.setItem(CHAVE_TEMA, nova)
    } catch {
      // Sem persistência; a escolha vale para esta sessão.
    }
  }, [])

  const alternar = useCallback(() => {
    definirPreferencia(tema === 'escuro' ? 'claro' : 'escuro')
  }, [definirPreferencia, tema])

  const valor = useMemo(() => ({ preferencia, tema, definirPreferencia, alternar }), [preferencia, tema, definirPreferencia, alternar])

  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>
}
