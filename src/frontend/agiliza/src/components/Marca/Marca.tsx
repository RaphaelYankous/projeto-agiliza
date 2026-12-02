import styles from './Marca.module.css'

type MarcaProps = {
  /** Altura do símbolo em px; o nome acompanha. */
  tamanho?: number
  /** Só o símbolo, sem o nome ao lado. */
  somenteSimbolo?: boolean
  /** Para fundos escuros fixos (ex.: navy), independente do tema. */
  claro?: boolean
  className?: string
}

/** Marca do Agiliza: símbolo geométrico + nome em texto (nítido em qualquer tamanho e tema). */
export function Marca({ tamanho = 28, somenteSimbolo = false, claro = false, className }: MarcaProps) {
  return (
    <span
      className={[styles.marca, claro ? styles.claro : '', className ?? ''].join(' ')}
      style={{ fontSize: Math.round(tamanho * 0.72) }}
    >
      <svg
        width={tamanho}
        height={tamanho}
        viewBox="0 0 32 32"
        aria-hidden="true"
        className={styles.simbolo}
      >
        <rect width="32" height="32" rx="8" className={styles.fundo} />
        {/* "A" estilizado cujo travessão vira um visto: agendou, está feito. */}
        <path
          d="M9 23.5 15.2 8.5h1.6L23 23.5"
          fill="none"
          className={styles.traco}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.6 18.2l2.6 2.6 6.2-6.2"
          fill="none"
          className={styles.visto}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {somenteSimbolo ? <span className={styles.oculto}>Agiliza</span> : <span className={styles.nome}>Agiliza</span>}
    </span>
  )
}
