import { Alert } from '../../components/Alert'
import { AvisoSemEstabelecimento } from '../../components/AvisoSemEstabelecimento'
import { useEstabelecimentoDoGestor } from '../../hooks/useEstabelecimentoDoGestor'
import styles from './NovoProfissional.module.css'

export function NovoProfissional() {
  const estado = useEstabelecimentoDoGestor()

  return (
    <section className={styles.pagina}>
      <h1 className={styles.titulo}>Novo profissional</h1>

      {estado.status === 'carregando' && <p className={styles.carregando}>Carregando…</p>}
      {estado.status === 'erro' && (
        <Alert variant="error">
          Não foi possível carregar o seu estabelecimento. Tente novamente mais tarde.
        </Alert>
      )}
      {estado.status === 'semEstabelecimento' && <AvisoSemEstabelecimento />}
    </section>
  )
}
