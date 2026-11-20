import { useState } from 'react'
import { ActionButton } from '../ActionButton'
import { Alert } from '../Alert'
import { Modal } from '../Modal'
import {
  AgendamentoError,
  cancelarAgendamento,
  marcarNaoCompareceu,
  podeCancelar,
  podeMarcarNaoCompareceu,
  type StatusAgendamento,
} from '../../services/agendamentosService'
import styles from './AcoesAtendimento.module.css'

export type TipoAcaoAtendimento = 'cancelar' | 'naoCompareceu'

export type DadosAtendimentoAcao = {
  id: string
  cliente: string
  servico: string
  horaInicio: string
  horaFim: string
  status: StatusAgendamento
}

function formatarHora(dataIso: string): string {
  return new Date(dataIso).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatarData(data: string): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(`${data}T12:00:00`))
}

type BotoesAcaoAtendimentoProps = {
  agendamento: DadosAtendimentoAcao
  aoEscolherAcao: (acao: TipoAcaoAtendimento, agendamento: DadosAtendimentoAcao) => void
  agora?: Date
  className?: string
}

export function BotoesAcaoAtendimento({
  agendamento,
  aoEscolherAcao,
  agora,
  className,
}: BotoesAcaoAtendimentoProps) {
  const referencia = agora ?? new Date()
  const mostrarCancelar = podeCancelar(agendamento.status, agendamento.horaInicio, referencia)
  const mostrarNaoCompareceu = podeMarcarNaoCompareceu(
    agendamento.status,
    agendamento.horaInicio,
    referencia,
  )

  if (!mostrarCancelar && !mostrarNaoCompareceu) return null

  return (
    <div className={[styles.grupoBotoes, className].filter(Boolean).join(' ')}>
      {mostrarCancelar && (
        <ActionButton
          variant="dangerOutline"
          className={styles.botaoAcao}
          onClick={() => aoEscolherAcao('cancelar', agendamento)}
        >
          Cancelar agendamento
        </ActionButton>
      )}
      {mostrarNaoCompareceu && (
        <ActionButton
          variant="outline"
          className={styles.botaoAcao}
          onClick={() => aoEscolherAcao('naoCompareceu', agendamento)}
        >
          Não compareceu
        </ActionButton>
      )}
    </div>
  )
}

type ModalConfirmacaoAtendimentoProps = {
  acao: TipoAcaoAtendimento
  agendamento: DadosAtendimentoAcao
  data: string
  temFidelidade: boolean
  aoFechar: () => void
  aoConcluir: () => void
}

export function ModalConfirmacaoAtendimento({
  acao,
  agendamento,
  data,
  temFidelidade,
  aoFechar,
  aoConcluir,
}: ModalConfirmacaoAtendimentoProps) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string>()

  const ehCancelamento = acao === 'cancelar'
  const titulo = ehCancelamento ? 'Cancelar agendamento' : 'Marcar como não compareceu'
  const periodo = `${formatarHora(agendamento.horaInicio)}–${formatarHora(agendamento.horaFim)}`
  const dataFormatada = formatarData(data)

  async function confirmar() {
    if (enviando) return
    setEnviando(true)
    setErro(undefined)
    try {
      if (ehCancelamento) {
        await cancelarAgendamento(agendamento.id)
      } else {
        await marcarNaoCompareceu(agendamento.id)
      }
      aoConcluir()
    } catch (falha) {
      setErro(
        falha instanceof AgendamentoError
          ? falha.message
          : 'Ocorreu um erro inesperado. Tente novamente.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={titulo} aoFechar={aoFechar} fechamentoBloqueado={enviando}>
      <dl className={styles.resumo}>
        <div>
          <dt>Cliente</dt>
          <dd>{agendamento.cliente}</dd>
        </div>
        <div>
          <dt>Serviço</dt>
          <dd>{agendamento.servico}</dd>
        </div>
        <div>
          <dt>Data</dt>
          <dd>{dataFormatada}</dd>
        </div>
        <div>
          <dt>Horário</dt>
          <dd>{periodo}</dd>
        </div>
      </dl>

      {ehCancelamento ? (
        <p className={styles.aviso}>
          O horário voltará a ficar livre na agenda e o cliente receberá um e-mail informando o
          cancelamento.
        </p>
      ) : (
        <div className={styles.avisosFalta}>
          <p className={styles.aviso}>
            Esta marcação é definitiva e não pode ser desfeita.
          </p>
          {temFidelidade && (
            <p className={styles.aviso}>
              O cliente não vai receber os pontos de fidelidade deste atendimento.
            </p>
          )}
          <p className={styles.aviso}>
            A avaliação do cliente para este atendimento, se houver, será apagada.
          </p>
        </div>
      )}

      {erro && <Alert variant="error">{erro}</Alert>}

      <div className={styles.acoesModal}>
        <ActionButton variant="secondary" disabled={enviando} onClick={aoFechar}>
          {ehCancelamento ? 'Manter agendamento' : 'Voltar'}
        </ActionButton>
        <ActionButton
          variant="danger"
          loading={enviando}
          loadingText={ehCancelamento ? 'Cancelando…' : 'Salvando…'}
          onClick={() => void confirmar()}
        >
          {ehCancelamento ? 'Confirmar cancelamento' : 'Confirmar não compareceu'}
        </ActionButton>
      </div>
    </Modal>
  )
}
