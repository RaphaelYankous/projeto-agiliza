import type { Perfil } from '../services/sessao'

// Tela de perfil de cada tipo de usuário. Perfis sem tela de perfil ficam de fora.
export const CAMINHO_PERFIL: Partial<Record<Perfil, string>> = {
  profissional: '/perfil',
  cliente: '/cliente/perfil',
  gestor: '/gestor/perfil',
}
