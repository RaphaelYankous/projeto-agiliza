import { motion } from 'motion/react'
import { useFavoritos } from '../../contexts/FavoritosContext'
import { Icone } from '../Icone'
import styles from './BotaoFavorito.module.css'

type Props = { estabelecimentoId: string; nome: string; flutuante?: boolean }

/** Coração para favoritar um estabelecimento (só aparece para clientes). */
export function BotaoFavorito({ estabelecimentoId, nome, flutuante = false }: Props) {
  const { ativo, ehFavorito, alternar } = useFavoritos()
  if (!ativo) return null
  const marcado = ehFavorito(estabelecimentoId)
  return (
    <motion.button
      type="button"
      className={[styles.botao, marcado ? styles.marcado : '', flutuante ? styles.flutuante : ''].join(' ')}
      aria-pressed={marcado}
      aria-label={marcado ? `Remover ${nome} dos favoritos` : `Favoritar ${nome}`}
      title={marcado ? 'Remover dos favoritos' : 'Favoritar'}
      onClick={(evento) => {
        evento.preventDefault()
        evento.stopPropagation()
        void alternar(estabelecimentoId)
      }}
      whileTap={{ scale: 0.85 }}
    >
      <motion.span key={String(marcado)} initial={{ scale: marcado ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }} className={styles.icone}>
        <Icone nome="coracao" tamanho={20} preenchido={marcado} />
      </motion.span>
    </motion.button>
  )
}
