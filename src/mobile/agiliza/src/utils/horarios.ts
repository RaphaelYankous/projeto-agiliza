export type HorarioSemanal = { diaSemana: number; horaInicio: string; horaFim: string }
export type Funcionamento = { horarioAbertura: string; horarioFechamento: string }

export const DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']

export const DIAS_COM_ARTIGO = [
  'no domingo',
  'na segunda-feira',
  'na terça-feira',
  'na quarta-feira',
  'na quinta-feira',
  'na sexta-feira',
  'no sábado',
]

export const INICIAIS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

export function minutosDoDia(hora: string): number {
  const [horas, minutos] = hora.split(':').map(Number)
  return horas * 60 + minutos
}

export type StatusFuncionamento = 'aberto' | 'fechado' | 'indefinido'

function minutosValidos(hora: string | null | undefined): number | null {
  if (!hora) return null
  const [horas, minutos] = hora.split(':').map(Number)
  if (!Number.isInteger(horas) || !Number.isInteger(minutos)) return null
  return horas * 60 + minutos
}

export function statusFuncionamento(
  abertura: string | null | undefined,
  fechamento: string | null | undefined,
  agora: Date = new Date(),
): StatusFuncionamento {
  const inicio = minutosValidos(abertura)
  const fim = minutosValidos(fechamento)
  if (inicio === null || fim === null) return 'indefinido'

  const minutoAtual = agora.getHours() * 60 + agora.getMinutes()
  const aberto = inicio <= fim ? minutoAtual >= inicio && minutoAtual < fim : minutoAtual >= inicio || minutoAtual < fim
  return aberto ? 'aberto' : 'fechado'
}

export function horaCurta(hora: string): string {
  return hora.slice(0, 5)
}

export function faixaDoHorario(horario: Pick<HorarioSemanal, 'horaInicio' | 'horaFim'>): string {
  return `${horaCurta(horario.horaInicio)} às ${horaCurta(horario.horaFim)}`
}

export function descreverHorario(horario: HorarioSemanal): string {
  return `${DIAS[horario.diaSemana].toLowerCase()}, das ${horaCurta(horario.horaInicio)} às ${horaCurta(horario.horaFim)}`
}

export function emOrdem<T extends HorarioSemanal>(horarios: T[]): T[] {
  return [...horarios].sort((a, b) => a.diaSemana - b.diaSemana || a.horaInicio.localeCompare(b.horaInicio))
}

export function validarHorario(
  novo: HorarioSemanal,
  existentes: HorarioSemanal[],
  funcionamento?: Funcionamento,
): string | undefined {
  const inicio = minutosDoDia(novo.horaInicio)
  const fim = minutosDoDia(novo.horaFim)
  if (fim <= inicio) return 'O horário final precisa ser posterior ao horário inicial.'
  if (
    funcionamento &&
    (inicio < minutosDoDia(funcionamento.horarioAbertura) || fim > minutosDoDia(funcionamento.horarioFechamento))
  ) {
    return `O horário precisa estar dentro do funcionamento do estabelecimento (${horaCurta(funcionamento.horarioAbertura)} às ${horaCurta(funcionamento.horarioFechamento)}).`
  }
  const conflito = existentes.find(
    (outro) =>
      outro.diaSemana === novo.diaSemana &&
      inicio < minutosDoDia(outro.horaFim) &&
      fim > minutosDoDia(outro.horaInicio),
  )
  if (conflito) {
    return `Este horário se sobrepõe a outro já cadastrado ${DIAS_COM_ARTIGO[conflito.diaSemana]} (${horaCurta(conflito.horaInicio)} às ${horaCurta(conflito.horaFim)}).`
  }
  return undefined
}
