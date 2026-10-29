import { useAuth } from '../../contexts/AuthContext'
import { ROTULO_PERFIL } from '../../services/sessao'
import { ActionButton } from '../ActionButton'
import styles from './SessaoUsuario.module.css'

export function SessaoUsuario() {
  const { usuario, sair } = useAuth()
  if (!usuario) return null

  return (
    <div className={styles.sessao}>
      <p className={styles.identificacao}>
        <span className={styles.email} title={usuario.email}>
          {usuario.email}
        </span>
        <span className={styles.perfil}>{ROTULO_PERFIL[usuario.perfil]}</span>
      </p>
      <ActionButton variant="secondary" className={styles.sair} onClick={sair}>
        Sair
      </ActionButton>
    </div>
  )
}
