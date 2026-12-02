import { createContext, useContext } from 'react'
import { coresClaras, sombrasClaras, type Cores, type Sombras } from '@/styles/tema'

export type PreferenciaTema = 'claro' | 'escuro' | 'sistema'

export type TemaContextValue = {
  escuro: boolean
  cores: Cores
  sombras: Sombras
  preferencia: PreferenciaTema
  definirPreferencia: (preferencia: PreferenciaTema) => void
}

// Valor padrão (tema claro): permite renderizar componentes isolados em testes sem o provider.
export const TemaContext = createContext<TemaContextValue>({
  escuro: false,
  cores: coresClaras,
  sombras: sombrasClaras,
  preferencia: 'sistema',
  definirPreferencia: () => {},
})

export function useTema(): TemaContextValue {
  return useContext(TemaContext)
}

export function useCores(): Cores {
  return useContext(TemaContext).cores
}

export function useSombras(): Sombras {
  return useContext(TemaContext).sombras
}
