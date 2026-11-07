import { useId } from 'react'
import { Icone } from '../Icone'
import type { EstabelecimentoDoGestor } from '../../services/profissionaisService'
import styles from './SelecaoEstabelecimento.module.css'

type SelecaoEstabelecimentoProps = {
  rotulo?: string
  opcoes: EstabelecimentoDoGestor[]
  valor: string
  aoSelecionar: (estabelecimentoId: string) => void
  erro?: string
  disabled?: boolean
}

export function SelecaoEstabelecimento({
  rotulo = 'Estabelecimento',
  opcoes,
  valor,
  aoSelecionar,
  erro,
  disabled = false,
}: SelecaoEstabelecimentoProps) {
  const id = useId()
  const erroId = `${id}-erro`

  return (
    <div className={styles.campo}>
      <label htmlFor={id} className={styles.rotulo}>
        {rotulo}
      </label>

      <div className={`${styles.caixa} ${erro ? styles.caixaComErro : ''}`}>
        <select
          id={id}
          className={styles.selecao}
          value={valor}
          disabled={disabled}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? erroId : undefined}
          onChange={(evento) => aoSelecionar(evento.target.value)}
        >
          {opcoes.map((opcao) => (
            <option key={opcao.id} value={opcao.id}>
              {opcao.nome}
            </option>
          ))}
        </select>
        <span className={styles.seta} aria-hidden="true">
          <Icone nome="seta-baixo" />
        </span>
      </div>

      {erro && (
        <span id={erroId} className={styles.erro}>
          {erro}
        </span>
      )}
    </div>
  )
}
