import type {
  AgendaDoDia,
  AgendamentoDaAgenda,
  BloqueioDaAgenda,
} from '@/services/agendaProfissionalService'
import { minutosDoDia } from '@/utils/horarios'

export type TipoHorario = 'livre' | 'agendado' | 'bloqueado'

export type HorarioDaGrade = {
  inicio: number
  fim: number
  tipo: TipoHorario
  agendamento?: AgendamentoDaAgenda
  bloqueio?: BloqueioDaAgenda
}

export function horaDoMinuto(minutos: number): string {
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  return `${String(horas).padStart(2, '0')}:${String(resto).padStart(2, '0')}`
}

export function minutosDaData(data: string, dia: string): number {
  const instante = new Date(data).getTime()
  const inicio = new Date(`${dia}T00:00:00`).getTime()
  return Math.round((instante - inicio) / 60_000)
}

export function montarGrade(agenda: AgendaDoDia): HorarioDaGrade[] {
  const janelas = agenda.disponibilidades
    .map((disponibilidade) => ({
      inicio: minutosDoDia(disponibilidade.horaInicio),
      fim: minutosDoDia(disponibilidade.horaFim),
    }))
    .filter((janela) => janela.fim > janela.inicio)

  if (janelas.length === 0) return []

  const pontos = new Set<number>()
  for (const janela of janelas) {
    pontos.add(janela.inicio)
    pontos.add(janela.fim)
    for (let ponto = janela.inicio + 30; ponto < janela.fim; ponto += 30) pontos.add(ponto)
  }
  for (const agendamento of agenda.agendamentos) {
    pontos.add(minutosDaData(agendamento.horaInicio, agenda.data))
    pontos.add(minutosDaData(agendamento.horaFim, agenda.data))
  }
  for (const bloqueio of agenda.bloqueios) {
    if (bloqueio.horaInicio) pontos.add(minutosDoDia(bloqueio.horaInicio))
    if (bloqueio.horaFim) pontos.add(minutosDoDia(bloqueio.horaFim))
  }

  const limites = [...pontos]
    .filter((ponto) => Number.isFinite(ponto) && ponto >= 0 && ponto <= 1440)
    .sort((a, b) => a - b)

  const linhas: HorarioDaGrade[] = []
  for (let indice = 0; indice < limites.length - 1; indice++) {
    const inicio = limites[indice]
    const fim = limites[indice + 1]
    if (!janelas.some((janela) => inicio >= janela.inicio && fim <= janela.fim)) continue

    const bloqueio = agenda.bloqueios.find(
      (item) =>
        !item.horaInicio ||
        !item.horaFim ||
        (inicio < minutosDoDia(item.horaFim) && fim > minutosDoDia(item.horaInicio)),
    )
    const agendamento = agenda.agendamentos.find(
      (item) =>
        inicio < minutosDaData(item.horaFim, agenda.data) &&
        fim > minutosDaData(item.horaInicio, agenda.data),
    )
    const tipo: TipoHorario = bloqueio ? 'bloqueado' : agendamento ? 'agendado' : 'livre'
    const anterior = linhas[linhas.length - 1]

    const mesmoItem =
      anterior?.fim === inicio &&
      anterior.tipo === tipo &&
      (tipo === 'bloqueado'
        ? anterior.bloqueio?.id === bloqueio?.id
        : tipo === 'agendado'
          ? anterior.agendamento?.id === agendamento?.id
          : false)

    if (mesmoItem && anterior) {
      anterior.fim = fim
    } else {
      linhas.push({ inicio, fim, tipo, bloqueio, agendamento })
    }
  }

  return linhas
}
