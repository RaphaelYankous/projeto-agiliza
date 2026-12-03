import { Alert } from '../../components/Alert'
import styles from './CriarEstabelecimento.module.css'
import { Carregando } from '../../components/Carregando'

type EstadoDoEstabelecimentoProps = {
  titulo: string
  status: 'carregando' | 'erro'
}

export function EstadoDoEstabelecimento({ titulo, status }: EstadoDoEstabelecimentoProps) {
  return (
    <div className={styles.tela}>
      <h2>{titulo}</h2>
      {status === 'carregando' ? (
        <Carregando texto="Carregando…" variante="detalhe" />
      ) : (
        <Alert variant="error">
          Não foi possível carregar o seu estabelecimento. Tente novamente mais tarde.
        </Alert>
      )}
    </div>
  )
}
