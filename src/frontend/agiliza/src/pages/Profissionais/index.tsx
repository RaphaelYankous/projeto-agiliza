import { useNavigate } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import { AvisoSemEstabelecimento } from '../../components/AvisoSemEstabelecimento'
import { useEstabelecimentoDoGestor } from '../../hooks/useEstabelecimentoDoGestor'
import { useProfissionaisDoEstabelecimento } from '../../hooks/useProfissionaisDoEstabelecimento'
import { CartaoProfissional } from './CartaoProfissional'
import styles from './Profissionais.module.css'

export function Profissionais() {
  const navigate = useNavigate()
  const estado = useEstabelecimentoDoGestor()
  const lista = useProfissionaisDoEstabelecimento(
    estado.status === 'pronto' ? estado.estabelecimento.id : undefined,
  )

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

      {estado.status === 'pronto' && lista.status === 'carregando' && (
        <p className={styles.carregando}>Carregando profissionais…</p>
      )}
      {estado.status === 'pronto' && lista.status === 'erro' && (
        <Alert variant="error">
          Não foi possível carregar os profissionais. Tente novamente mais tarde.
        </Alert>
      )}
      {estado.status === 'pronto' && lista.status === 'pronto' && (
        lista.profissionais.length === 0 ? (
          <div className={styles.vazio}>
            <h2>Nenhum profissional cadastrado</h2>
            <p>Cadastre o primeiro profissional da sua equipe.</p>
          </div>
        ) : (
          <ul className={styles.lista}>
            {lista.profissionais.map((profissional) => (
              <li key={profissional.id}>
                <CartaoProfissional profissional={profissional} />
              </li>
            ))}
          </ul>
        )
      )}
    </section>
  )
}
