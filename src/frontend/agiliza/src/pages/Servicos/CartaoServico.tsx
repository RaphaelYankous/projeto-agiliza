import { useNavigate } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import type { ServicoDaLista } from '../../services/servicosService'
import { formatarPreco } from '../../utils/formatacao'
import styles from './Servicos.module.css'

type CartaoServicoProps = {
  servico: ServicoDaLista
  aoExcluir: (servico: ServicoDaLista) => void
}

/** Linha do catálogo de serviços: nome, preço e duração, com as ações à direita. */
export function CartaoServico({ servico, aoExcluir }: CartaoServicoProps) {
  const navigate = useNavigate()
  const duracao = `${servico.duracao} ${servico.duracao === 1 ? 'minuto' : 'minutos'}`

  return (
    <article className={styles.linha}>
      <div className={styles.linhaInfo}>
        <h2 className={styles.nome}>{servico.nome}</h2>
        <p className={styles.preco}>
          {formatarPreco(servico.preco)} • {duracao}
        </p>
      </div>
      <div className={styles.linhaAcoes}>
        <ActionButton
          variant="secondary"
          className={styles.botaoPequeno}
          aria-label={`Editar ${servico.nome}`}
          onClick={() => navigate(`/gestor/servicos/${servico.id}/editar`)}
        >
          Editar
        </ActionButton>
        <ActionButton
          variant="dangerOutline"
          className={styles.botaoPequeno}
          aria-label={`Excluir ${servico.nome}`}
          onClick={() => aoExcluir(servico)}
        >
          Excluir
        </ActionButton>
      </div>
    </article>
  )
}
