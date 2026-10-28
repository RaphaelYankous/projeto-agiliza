import { Link, useLocation } from 'react-router'
import { Alert } from '../../components/Alert'
import { AuthLayout } from '../../components/AuthLayout'
import styles from './LoginProvisorio.module.css'

/**
 * Página provisória: recebe o usuário após o cadastro.
 * Será substituída pela tela de login na story de login.
 */
export function LoginProvisorio() {
  const location = useLocation()
  const cadastroOk = (location.state as { cadastroOk?: boolean } | null)?.cadastroOk === true

  return (
    <AuthLayout title="Entrar">
      <div className={styles.content}>
        {cadastroOk && (
          <Alert variant="success">Conta criada com sucesso! Em breve você poderá entrar por aqui.</Alert>
        )}

        <p className={styles.text}>A tela de login está em construção.</p>

        <p className={styles.footer}>
          Novo por aqui?{' '}
          <Link to="/cadastro" className={styles.link}>
            Criar conta
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
