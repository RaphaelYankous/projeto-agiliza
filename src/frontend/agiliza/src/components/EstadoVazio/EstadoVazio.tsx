import type { ReactNode } from 'react'
import { Icone, type NomeIcone } from '../Icone'
import styles from './EstadoVazio.module.css'

type EstadoVazioProps = {
  icone: NomeIcone
  titulo: string
  children?: ReactNode
  /** Ação principal (ex.: botão ou link "Cadastrar"). */
  acao?: ReactNode
  compacto?: boolean
}

/** Estado vazio padronizado: ícone em destaque, título, explicação e uma ação. */
export function EstadoVazio({ icone, titulo, children, acao, compacto = false }: EstadoVazioProps) {
  return (
    <div className={[styles.vazio, compacto ? styles.compacto : ''].join(' ')}>
      <span className={styles.icone} aria-hidden="true">
        <span className={styles.anel} />
        <Icone nome={icone} tamanho={compacto ? 22 : 28} />
      </span>
      <h2 className={styles.titulo}>{titulo}</h2>
      {children && <p className={styles.texto}>{children}</p>}
      {acao && <div className={styles.acao}>{acao}</div>}
    </div>
  )
}
