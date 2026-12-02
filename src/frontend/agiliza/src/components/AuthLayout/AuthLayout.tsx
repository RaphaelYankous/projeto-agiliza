import type { ReactNode } from 'react'
import logoAgiliza from '../../assets/logo-agiliza.png'
import logoEscuro from '../../assets/logo-agiliza-escuro.png'
import { useTema } from '../../contexts/TemaContext'
import { Icone } from '../Icone'
import styles from './AuthLayout.module.css'

type AuthLayoutProps = {
  title?: string
  children: ReactNode
}

const DESTAQUES = [
  { icone: 'agenda', texto: 'Agenda sempre atualizada, sem troca de mensagens' },
  { icone: 'relogio', texto: 'Horários livres na hora, para clientes e equipe' },
  { icone: 'presente', texto: 'Programa de fidelidade que traz o cliente de volta' },
] as const

export function AuthLayout({ title, children }: AuthLayoutProps) {
  const { tema } = useTema()
  return (
    <div className={styles.page}>
      <aside className={styles.marca}>
        <img src={logoEscuro} alt="" className={styles.logoMarca} />
        <p className={styles.chamada}>Seu salão no ritmo certo.</p>
        <ul className={styles.destaques}>
          {DESTAQUES.map(({ icone, texto }) => (
            <li key={texto}>
              <span className={styles.iconeDestaque}><Icone nome={icone} tamanho={18} /></span>
              {texto}
            </li>
          ))}
        </ul>
      </aside>

      <main className={styles.content}>
        <div className={styles.brand}>
          <img src={tema === 'escuro' ? logoEscuro : logoAgiliza} alt="Agiliza" className={styles.logo} />
          <img src={logoEscuro} alt="" className={styles.logoCelular} />
          <p className={styles.tagline}>Agende seu horário em segundos</p>
        </div>

        <section className={styles.card}>
          {title && <h1 className={styles.title}>{title}</h1>}
          {children}
        </section>
      </main>
    </div>
  )
}
