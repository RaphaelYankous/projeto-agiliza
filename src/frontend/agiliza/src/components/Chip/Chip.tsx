import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './Chip.module.css'

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  ativo?: boolean
  children: ReactNode
}

export function Chip({ ativo = false, type = 'button', className, children, ...rest }: ChipProps) {
  const classes = [styles.chip, ativo ? styles.chipAtivo : '', className ?? ''].join(' ')

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  )
}
