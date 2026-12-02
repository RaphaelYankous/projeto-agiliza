import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Icone } from '../Icone'
import { Marca } from '../Marca'
import styles from './AuthLayout.module.css'

type AuthLayoutProps = {
  title?: string
  children: ReactNode
}

const DESTAQUES = [
  { icone: 'agenda', titulo: 'Agenda em tempo real', texto: 'Horários livres atualizados para clientes e equipe.' },
  { icone: 'grafico', titulo: 'Gestão com números', texto: 'Faturamento, ocupação e desempenho da equipe.' },
  { icone: 'presente', titulo: 'Fidelidade integrada', texto: 'Pontos e prêmios que trazem o cliente de volta.' },
] as const

export function AuthLayout({ title, children }: AuthLayoutProps) {
  return (
    <div className={styles.page}>
      <aside className={styles.marca}>
        <Link to="/" className={styles.linkMarca} aria-label="Agiliza, página inicial">
          <Marca tamanho={30} claro />
        </Link>
        <div className={styles.meio}>
          <p className={styles.chamada}>Agendamento e gestão para salões, barbearias e estética.</p>
          <ul className={styles.destaques}>
            {DESTAQUES.map(({ icone, titulo, texto }) => (
              <li key={titulo}>
                <span className={styles.iconeDestaque}><Icone nome={icone} tamanho={16} /></span>
                <span>
                  <strong>{titulo}</strong>
                  {texto}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className={styles.rodape}>© {new Date().getFullYear()} Agiliza</p>
      </aside>

      <main className={styles.content}>
        <Link to="/" className={styles.marcaCelular} aria-label="Agiliza, página inicial">
          <Marca tamanho={28} />
        </Link>
        <section className={styles.card}>
          {title && <h1 className={styles.title}>{title}</h1>}
          {children}
        </section>
      </main>
    </div>
  )
}
