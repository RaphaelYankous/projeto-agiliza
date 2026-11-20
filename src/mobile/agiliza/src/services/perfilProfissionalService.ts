import type { Funcionamento } from '@/utils/horarios'
import { api } from './api'

type MeuPerfilProfissional = {
  horarioAbertura?: string | null
  horarioFechamento?: string | null
}

export async function buscarMeuFuncionamento(): Promise<Funcionamento | undefined> {
  const { data } = await api.get<MeuPerfilProfissional>('/meu-perfil-profissional')
  const { horarioAbertura, horarioFechamento } = data
  return horarioAbertura && horarioFechamento ? { horarioAbertura, horarioFechamento } : undefined
}
