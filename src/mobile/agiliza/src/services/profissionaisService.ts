import { api } from './api'

export type ProfissionalDaLista = {
  id: string
  nome: string
  sobrenome: string
  email: string
  foto: string | null
  servicos: { id: string; nome: string }[]
  temHorarios: boolean
}

export async function listarProfissionais(estabelecimentoId: string): Promise<ProfissionalDaLista[]> {
  const { data } = await api.get<ProfissionalDaLista[]>(`/estabelecimentos/${estabelecimentoId}/profissionais`)
  return data
}
