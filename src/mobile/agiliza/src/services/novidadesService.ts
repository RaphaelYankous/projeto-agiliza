// Endpoints das funcionalidades novas: estatísticas, avaliações públicas,
// favoritos, "agendar de novo", notificações e categorias.
import { api } from './api'
import type { EstabelecimentoBusca } from './estabelecimentoService'

/* ---------- Estatísticas ---------- */

export type PontoSerie = { data: string; agendamentos: number; concluidos: number; faturamento: number }

export type Totais = {
  agendamentos: number
  concluidos: number
  faturamento: number
  ticketMedio: number
  cancelamentos: number
  taxaCancelamento: number
  notaMedia: number | null
  totalAvaliacoes: number
}

export type EstatisticasEstabelecimento = {
  periodo: { de: string; ate: string; dias: number }
  totais: Totais & { clientesNovos: number; clientesRecorrentes: number }
  anterior: Totais
  serie: PontoSerie[]
  topServicos: { id: string; nome: string; quantidade: number; faturamento: number }[]
  profissionais: { id: string; nome: string; atendimentos: number; faturamento: number; notaMedia: number | null }[]
}

function dataIso(data: Date) {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`
}

export function ultimosDias(dias: number, hoje = new Date()) {
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - (dias - 1))
  return { de: dataIso(inicio), ate: dataIso(hoje) }
}

export function variacao(atual: number, anterior: number): number | null {
  if (!anterior) return atual ? null : 0
  return (atual - anterior) / anterior
}

export async function buscarEstatisticas(dias: number): Promise<EstatisticasEstabelecimento> {
  const { data } = await api.get<EstatisticasEstabelecimento>('/estabelecimentos/meu/estatisticas', { params: ultimosDias(dias) })
  return data
}

/* ---------- Avaliações públicas ---------- */

export type AvaliacaoPublica = {
  id: string
  nota: number
  comentario: string | null
  cliente: string
  servico: string | null
  profissional: string | null
  createdAt: string
  resposta: string | null
}

export type PaginaAvaliacoes = {
  media: number | null
  total: number
  distribuicao: Record<'1' | '2' | '3' | '4' | '5', number>
  itens: AvaliacaoPublica[]
}

export async function listarAvaliacoes(estabelecimentoId: string, pagina = 1, limite = 5): Promise<PaginaAvaliacoes> {
  const { data } = await api.get<PaginaAvaliacoes>(`/estabelecimentos/${encodeURIComponent(estabelecimentoId)}/avaliacoes`, {
    params: { pagina, limite },
  })
  return data
}

export async function responderAvaliacao(id: string, resposta: string): Promise<AvaliacaoPublica> {
  const { data } = await api.put<AvaliacaoPublica>(`/avaliacoes/${encodeURIComponent(id)}/resposta`, { resposta })
  return data
}

/* ---------- Favoritos e recentes ---------- */

export type AgendamentoRecente = {
  estabelecimento: { id: string; nome: string; fotoAtualizadaEm: string | null }
  servico: { id: string; nome: string; preco: number; duracao: number }
  profissional: { id: string; nome: string }
  ultimaVez: string
}

export async function listarFavoritos(): Promise<EstabelecimentoBusca[]> {
  const { data } = await api.get<EstabelecimentoBusca[]>('/favoritos')
  return Array.isArray(data) ? data : []
}

export async function favoritar(id: string): Promise<void> {
  await api.put(`/favoritos/${encodeURIComponent(id)}`)
}

export async function desfavoritar(id: string): Promise<void> {
  await api.delete(`/favoritos/${encodeURIComponent(id)}`)
}

export async function listarRecentes(): Promise<AgendamentoRecente[]> {
  const { data } = await api.get<AgendamentoRecente[]>('/agendamentos/meus/recentes')
  return Array.isArray(data) ? data : []
}

/* ---------- Notificações ---------- */

export type Notificacao = { id: string; tipo: string; titulo: string; mensagem: string; lida: boolean; criadaEm: string }

export async function listarNotificacoes(): Promise<Notificacao[]> {
  const { data } = await api.get<Notificacao[]>('/notificacoes')
  return Array.isArray(data) ? data : []
}

export async function contarNaoLidas(): Promise<number> {
  const { data } = await api.get<{ total: number }>('/notificacoes/nao-lidas/contagem')
  return data.total
}

export async function marcarComoLida(id: string): Promise<void> {
  await api.patch(`/notificacoes/${encodeURIComponent(id)}/lida`)
}

export async function marcarTodasComoLidas(): Promise<void> {
  await api.patch('/notificacoes/lidas')
}

/* ---------- Categorias ---------- */

export type Categoria = { valor: string; rotulo: string }

export async function listarCategorias(): Promise<Categoria[]> {
  try {
    const { data } = await api.get<Categoria[]>('/estabelecimentos/categorias')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

/* ---------- Formatação ---------- */

export function tempoRelativo(iso: string, agora = new Date()): string {
  const minutos = Math.floor((agora.getTime() - new Date(iso).getTime()) / 60_000)
  if (!Number.isFinite(minutos)) return ''
  if (minutos < 1) return 'agora'
  if (minutos < 60) return `há ${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `há ${horas} h`
  const dias = Math.floor(horas / 24)
  if (dias === 1) return 'ontem'
  if (dias < 30) return `há ${dias} dias`
  const meses = Math.round(dias / 30)
  return meses <= 1 ? 'há 1 mês' : `há ${meses} meses`
}
