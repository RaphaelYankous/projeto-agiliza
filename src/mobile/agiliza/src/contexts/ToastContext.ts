import { createContext, useContext } from 'react'

export type TipoToast = 'sucesso' | 'erro' | 'info'

export type ToastContextValue = {
  mostrar: (mensagem: string, tipo?: TipoToast) => void
}

// Fora do provider (testes de componentes isolados) o toast não faz nada.
export const ToastContext = createContext<ToastContextValue>({ mostrar: () => {} })

export function useToast(): ToastContextValue {
  return useContext(ToastContext)
}
