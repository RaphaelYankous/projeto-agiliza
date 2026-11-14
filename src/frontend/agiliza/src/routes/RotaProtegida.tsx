import type { ReactNode } from 'react'
import { Navigate, Outlet, useMatch } from 'react-router'
import { useAuth } from '../contexts/AuthContext'

type RotaProtegidaProps = {
  // Página mostrada em "/" para quem não está logado (a landing).
  paginaVisitante?: ReactNode
}

export function RotaProtegida({ paginaVisitante }: RotaProtegidaProps) {
  const { usuario, sessaoExpirada } = useAuth()
  const naRaiz = useMatch('/')

  if (!usuario) {
    if (paginaVisitante && naRaiz && !sessaoExpirada) return paginaVisitante
    return <Navigate to="/login" replace state={sessaoExpirada ? { sessaoExpirada: true } : undefined} />
  }
  return <Outlet />
}
