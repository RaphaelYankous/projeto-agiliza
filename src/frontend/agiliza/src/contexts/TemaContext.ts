import { createContext, useContext } from 'react'

export type PreferenciaTema = 'claro' | 'escuro' | 'sistema'
export type TemaAplicado = 'claro' | 'escuro'

export type TemaContextValue = {
  preferencia: PreferenciaTema
  tema: TemaAplicado
  definirPreferencia: (preferencia: PreferenciaTema) => void
  alternar: () => void
}

// Valor padrão: permite renderizar componentes isolados (testes) sem o provider.
const PADRAO: TemaContextValue = {
  preferencia: 'sistema',
  tema: 'claro',
  definirPreferencia: () => {},
  alternar: () => {},
}

export const TemaContext = createContext<TemaContextValue>(PADRAO)

export function useTema(): TemaContextValue {
  return useContext(TemaContext)
}
