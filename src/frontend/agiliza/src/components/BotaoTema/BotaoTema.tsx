import { useTema } from '../../contexts/TemaContext'
import { Icone } from '../Icone'
import styles from './BotaoTema.module.css'

type Props = { claro?: boolean }

/** Alterna entre tema claro e escuro. `claro` = ícone branco, para fundos navy. */
export function BotaoTema({ claro = false }: Props) {
  const { tema, alternar } = useTema()
  const escuro = tema === 'escuro'
  return (
    <button
      type="button"
      className={`${styles.botao} ${claro ? styles.sobreNavy : ''}`}
      onClick={alternar}
      aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
      title={escuro ? 'Tema claro' : 'Tema escuro'}
    >
      <span key={tema} className={styles.icone}>
        <Icone nome={escuro ? 'sol' : 'lua'} tamanho={20} />
      </span>
    </button>
  )
}
