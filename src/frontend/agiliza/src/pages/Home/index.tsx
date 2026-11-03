import { Link } from 'react-router'
import { Icone } from '../../components/Icone'
import { useAuth } from '../../contexts/AuthContext'
import { MENU_POR_PERFIL } from '../../routes/menuPorPerfil'
import { HomeCliente } from './HomeCliente'
import styles from './Home.module.css'

function HomePadrao() {
  const { usuario } = useAuth()
  const funcionalidades = usuario
    ? MENU_POR_PERFIL[usuario.perfil].filter((item) => item.descricao)
    : []

  return (
    <section className={styles.home}>
      <h1 className={styles.titulo}>Início</h1>
      <p className={styles.saudacao}>Olá! Boas-vindas ao Agiliza.</p>

      <ul className={styles.cartoes}>
        {funcionalidades.map((item) => (
          <li key={item.rotulo} className={styles.cartao}>
            <span className={styles.icone}>
              <Icone nome={item.icone} tamanho={24} />
            </span>
            <div className={styles.texto}>
              <h2 className={styles.rotulo}>{item.rotulo}</h2>
              <p className={styles.descricao}>{item.descricao}</p>
            </div>
            {item.caminho ? (
              <Link to={item.caminho} className={`${styles.selo} ${styles.seloAcesso}`}>
                Acessar
              </Link>
            ) : (
              <span className={styles.selo}>Em breve</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Home() {
  const { usuario } = useAuth()

  if (usuario?.perfil === 'cliente') return <HomeCliente />

  return <HomePadrao />
}