import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../contexts/AuthContext'
import type { Perfil } from '../services/sessao'

export function RotaPorPerfil({ perfis }: { perfis: Perfil[] }) {
  const { usuario } = useAuth()

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  if (!perfis.includes(usuario.perfil)) {
    return <Navigate to="/" replace state={{ acessoNegado: true }} />
  }

  return <Outlet />
}
