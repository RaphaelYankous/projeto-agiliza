import { useNavigate } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import { AvisoSemEstabelecimento } from '../../components/AvisoSemEstabelecimento'
import { useEstabelecimentoDoGestor } from '../../hooks/useEstabelecimentoDoGestor'
import styles from './Profissionais.module.css'

export function Profissionais() {
  const navigate = useNavigate()
  const estado = useEstabelecimentoDoGestor()

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <h1 className={styles.titulo}>Profissionais</h1>
        <p className={styles.subtitulo}>Gerencie a equipe do seu estabelecimento.</p>
      </header>

      {estado.status === 'carregando' && <p className={styles.carregando}>Carregando…</p>}
      {estado.status === 'erro' && (
        <Alert variant="error">
          Não foi possível carregar o seu estabelecimento. Tente novamente mais tarde.
        </Alert>
      )}
      {estado.status === 'semEstabelecimento' && <AvisoSemEstabelecimento />}

      <div className={styles.acoes}>
        <ActionButton
          disabled={estado.status !== 'pronto'}
          onClick={() => navigate('/gestor/profissionais/novo')}
        >
          Cadastrar novo profissional
        </ActionButton>
      </div>
    </section>
  )
}
