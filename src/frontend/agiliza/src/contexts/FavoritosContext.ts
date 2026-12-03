import { createContext, useContext } from 'react'

export type FavoritosContextValue = {
  ativo: boolean
  ids: ReadonlySet<string>
  ehFavorito: (estabelecimentoId: string) => boolean
  alternar: (estabelecimentoId: string) => Promise<void>
  versao: number
}

// Valor padrão: fora do provider (ou para quem não é cliente), favoritos ficam desligados.
export const FavoritosContext = createContext<FavoritosContextValue>({
  ativo: false,
  ids: new Set(),
  ehFavorito: () => false,
  alternar: async () => {},
  versao: 0,
})

export function useFavoritos(): FavoritosContextValue {
  return useContext(FavoritosContext)
}
