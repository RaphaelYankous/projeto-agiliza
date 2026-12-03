import styles from './Mockups.module.css'

// Ilustrações pequenas e decorativas dos cartões de recursos (fora da árvore acessível).

const HORARIOS = [
  { hora: '09:00', estado: 'ocupado' },
  { hora: '09:30', estado: 'livre' },
  { hora: '10:00', estado: 'ocupado' },
  { hora: '10:30', estado: 'selecionado' },
  { hora: '11:00', estado: 'livre' },
  { hora: '11:30', estado: 'livre' },
  { hora: '14:00', estado: 'livre' },
  { hora: '14:30', estado: 'ocupado' },
] as const

export function MiniVisual({ perfil }: { perfil: 'cliente' | 'gestor' }) {
  if (perfil === 'gestor') {
    const barras = [42, 58, 50, 74, 66, 92, 80]
    return (
      <div className={styles.miniGrafico} aria-hidden="true">
        {barras.map((altura, indice) => (
          <span key={indice} style={{ height: `${altura}%` }} className={indice === barras.length - 2 ? styles.barraDestaque : ''} />
        ))}
      </div>
    )
  }

  return (
    <div className={styles.miniHorarios} aria-hidden="true">
      {HORARIOS.map(({ hora, estado }) => (
        <span key={hora} className={styles[estado]}>
          {hora}
        </span>
      ))}
    </div>
  )
}
