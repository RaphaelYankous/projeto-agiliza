import { useEffect, useRef, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import styles from './Modal.module.css'

type ModalProps = {
  titulo: string
  aoFechar: () => void
  children: ReactNode
  aoEnviar?: (evento: FormEvent<HTMLFormElement>) => void
  fechamentoBloqueado?: boolean
  className?: string
}

const FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function Modal({
  titulo,
  aoFechar,
  children,
  aoEnviar,
  fechamentoBloqueado = false,
  className,
}: ModalProps) {
  const caixaRef = useRef<HTMLElement & HTMLFormElement>(null)

  function fechar() {
    if (!fechamentoBloqueado) aoFechar()
  }

  // Ao abrir, o foco vai para o diálogo (o leitor de tela anuncia o título);
  // ao fechar, volta para o elemento que o abriu.
  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null
    caixaRef.current?.focus()
    return () => anterior?.focus?.()
  }, [])

  function aoTeclar(evento: KeyboardEvent<HTMLElement>) {
    if (evento.key === 'Escape') {
      evento.stopPropagation()
      fechar()
      return
    }
    if (evento.key !== 'Tab' || !caixaRef.current) return

    // Mantém o Tab dentro do diálogo enquanto ele está aberto.
    const focaveis = Array.from(caixaRef.current.querySelectorAll<HTMLElement>(FOCAVEIS))
    if (focaveis.length === 0) {
      evento.preventDefault()
      return
    }
    const primeiro = focaveis[0]
    const ultimo = focaveis[focaveis.length - 1]
    if (evento.shiftKey && (document.activeElement === primeiro || document.activeElement === caixaRef.current)) {
      evento.preventDefault()
      ultimo.focus()
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault()
      primeiro.focus()
    }
  }

  const classes = [styles.caixa, className].filter(Boolean).join(' ')
  const propsDialogo = {
    ref: caixaRef,
    className: classes,
    role: 'dialog',
    'aria-modal': true,
    'aria-label': titulo,
    tabIndex: -1,
    onClick: (evento: { stopPropagation: () => void }) => evento.stopPropagation(),
    onKeyDown: aoTeclar,
  } as const
  const conteudo = <>
    <h2>{titulo}</h2>
    {children}
  </>

  return (
    <div className={styles.sobreposicao} onClick={fechar}>
      {aoEnviar ? (
        <form {...propsDialogo} onSubmit={aoEnviar}>
          {conteudo}
        </form>
      ) : (
        <section {...propsDialogo}>
          {conteudo}
        </section>
      )}
    </div>
  )
}
