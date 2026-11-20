import { STATUS_AGENDAMENTO, type StatusAgendamento } from '../../services/agendamentosService'
import styles from './StatusAtendimento.module.css'

const ROTULO: Record<StatusAgendamento, string> = {
  [STATUS_AGENDAMENTO.PENDENTE]: 'Pendente',
  [STATUS_AGENDAMENTO.CONCLUIDO]: 'Concluído',
  [STATUS_AGENDAMENTO.CANCELADO]: 'Cancelado',
  [STATUS_AGENDAMENTO.NAO_COMPARECEU]: 'Não compareceu',
}

const CLASSE: Record<StatusAgendamento, string> = {
  [STATUS_AGENDAMENTO.PENDENTE]: styles.pendente,
  [STATUS_AGENDAMENTO.CONCLUIDO]: styles.concluido,
  [STATUS_AGENDAMENTO.CANCELADO]: styles.cancelado,
  [STATUS_AGENDAMENTO.NAO_COMPARECEU]: styles.naoCompareceu,
}

type StatusAtendimentoProps = {
  status: StatusAgendamento
  className?: string
}

export function StatusAtendimento({ status, className }: StatusAtendimentoProps) {
  const rotulo = ROTULO[status] ?? 'Pendente'
  const classeStatus = CLASSE[status] ?? styles.pendente
  const classes = [styles.selo, classeStatus, className].filter(Boolean).join(' ')
  return <span className={classes}>{rotulo}</span>
}
