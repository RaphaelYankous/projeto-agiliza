import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../contexts/AuthContext'

export function RotaGestor() {
  const { usuario } = useAuth()

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  if (usuario.perfil !== 'gestor') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
