import { api } from './api'

export type ResumoMensalEstabelecimento = {
  servicosRealizados: number
  agendamentos: number
  faturamentoEstimado: number
  agendamentosHoje: number
}

export type EstabelecimentoGestor = {
  id: string
  nome: string
  razaoSocial: string
  cnpj: string
  email: string
  endereco: string
  latitude: number
  longitude: number
  telefone: string
  descricao?: string
  horarioAbertura: string
  horarioFechamento: string
  diasFuncionamento?: string[]
  fidelidade: boolean
  fotoAtualizadaEm?: string | null
}

export type ResumoEstabelecimento = {
  estabelecimento: EstabelecimentoGestor
  servicos: number | null
  profissionais: number | null
}

export async function carregarMeusEstabelecimentos(): Promise<EstabelecimentoGestor[]> {
  const { data } = await api.get<EstabelecimentoGestor[]>('/estabelecimentos/meus')

  return data
}

export async function contarServicos(estabelecimentoId: string): Promise<number> {
  const { data } = await api.get<unknown[]>(`/estabelecimentos/${estabelecimentoId}/servicos`)

  return data.length
}

export async function contarProfissionais(estabelecimentoId: string): Promise<number> {
  const { data } = await api.get<unknown[]>(`/estabelecimentos/${estabelecimentoId}/profissionais`)

  return data.length
}

export async function carregarPainelGestor(): Promise<ResumoEstabelecimento[]> {
  const estabelecimentos = await carregarMeusEstabelecimentos()

  return Promise.all(
    estabelecimentos.map(async (estabelecimento) => {
      const [servicos, profissionais] = await Promise.all([
        contarServicos(estabelecimento.id).catch(() => null),
        contarProfissionais(estabelecimento.id).catch(() => null),
      ])

      return { estabelecimento, servicos, profissionais }
    }),
  )
}

export async function carregarResumoMensal(estabelecimentoId: string): Promise<ResumoMensalEstabelecimento> {
  const { data } = await api.get<ResumoMensalEstabelecimento>(
    `/agendamentos/resumo/${estabelecimentoId}`,
  )

  return data
}
