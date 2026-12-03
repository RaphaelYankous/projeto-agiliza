import { useNavigate } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Chip } from '../../components/Chip'
import { Icone } from '../../components/Icone'
import type { ProfissionalDaLista } from '../../services/profissionaisService'
import styles from './Profissionais.module.css'

const SERVICOS_VISIVEIS = 3

type CartaoProfissionalProps = {
  profissional: ProfissionalDaLista
  aoExcluir: (profissional: ProfissionalDaLista) => void
}

export function CartaoProfissional({ profissional, aoExcluir }: CartaoProfissionalProps) {
  const navigate = useNavigate()
  const nomeCompleto = `${profissional.nome} ${profissional.sobrenome}`
  const visiveis = profissional.servicos.slice(0, SERVICOS_VISIVEIS)
  const restantes = profissional.servicos.slice(SERVICOS_VISIVEIS)

  const iniciais = `${profissional.nome.charAt(0)}${profissional.sobrenome.charAt(0)}`.toUpperCase()

  return (
    <article className={styles.linha}>
      {profissional.foto ? (
        <img className={styles.foto} src={profissional.foto} alt={`Foto de ${nomeCompleto}`} />
      ) : (
        <span className={styles.semFoto} aria-hidden="true">{iniciais}</span>
      )}
      <div className={styles.linhaInfo}>
        <h2 className={styles.nome}>{nomeCompleto}</h2>
        <p className={styles.email} title={profissional.email}>
          {profissional.email}
        </p>
        {profissional.servicos.length > 0 && (
          <ul className={styles.servicos} aria-label={`Serviços de ${nomeCompleto}`}>
            {visiveis.map((servico) => (
              <li key={servico.id}>
                <Chip estatico>{servico.nome}</Chip>
              </li>
            ))}
            {restantes.length > 0 && (
              <li>
                <Chip
                  estatico
                  title={restantes.map((servico) => servico.nome).join(', ')}
                >
                  +{restantes.length}
                </Chip>
              </li>
            )}
          </ul>
        )}
        {!profissional.temHorarios && (
          <p className={styles.semHorarios}>
            <Icone nome="relogio" tamanho={14} />
            <span>
              <strong>Sem horários cadastrados.</strong> Enquanto não tiver horário, este profissional não aparece para os clientes.
            </span>
          </p>
        )}
      </div>
      <div className={styles.acoesCartao}>
        <ActionButton
          variant="secondary"
          className={styles.botaoPequeno}
          aria-label={`Horários de ${nomeCompleto}`}
          onClick={() => navigate(`/gestor/profissionais/${profissional.id}/horarios`)}
        >
          Horários
        </ActionButton>
        <ActionButton
          variant="secondary"
          className={styles.botaoPequeno}
          aria-label={`Editar ${nomeCompleto}`}
          onClick={() => navigate(`/gestor/profissionais/${profissional.id}/editar`)}
        >
          Editar
        </ActionButton>
        <ActionButton
          variant="dangerOutline"
          className={styles.botaoPequeno}
          aria-label={`Excluir ${nomeCompleto}`}
          onClick={() => aoExcluir(profissional)}
        >
          Excluir
        </ActionButton>
      </div>
    </article>
  )
}
