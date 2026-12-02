import type { ReactNode } from 'react'
import { ActionButton } from '../ActionButton'
import { Icone, type NomeIcone } from '../Icone'
import { Modal } from '../Modal'
import styles from './ConfirmarDialogo.module.css'

type ConfirmarDialogoProps = {
  titulo: string
  children: ReactNode
  textoConfirmar?: string
  textoCancelar?: string
  perigo?: boolean
  carregando?: boolean
  icone?: NomeIcone
  aoConfirmar: () => void
  aoCancelar: () => void
}

/** Diálogo de confirmação acessível, no lugar de window.confirm. */
export function ConfirmarDialogo({
  titulo,
  children,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  perigo = false,
  carregando = false,
  icone,
  aoConfirmar,
  aoCancelar,
}: ConfirmarDialogoProps) {
  return (
    <Modal titulo={titulo} aoFechar={aoCancelar} fechamentoBloqueado={carregando} className={styles.dialogo}>
      <span className={[styles.selo, perigo ? styles.seloPerigo : ''].join(' ')} aria-hidden="true">
        <Icone nome={icone ?? (perigo ? 'lixeira' : 'confirmar')} tamanho={22} />
      </span>
      <div className={styles.mensagem}>{children}</div>
      <div className={styles.acoes}>
        <ActionButton variant="outline" onClick={aoCancelar} disabled={carregando}>
          {textoCancelar}
        </ActionButton>
        <ActionButton variant={perigo ? 'danger' : 'primary'} onClick={aoConfirmar} loading={carregando} loadingText="Aguarde…">
          {textoConfirmar}
        </ActionButton>
      </div>
    </Modal>
  )
}
