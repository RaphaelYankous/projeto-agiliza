import { useCallback, useId, useRef, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useFecharAoInteragirFora } from '../../hooks/useFecharAoInteragirFora'
import { Icone } from '../Icone'
import styles from './MenuUsuario.module.css'

export function MenuUsuario() {
  const { usuario, sair } = useAuth()
  const [aberto, setAberto] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const fechar = useCallback(() => setAberto(false), [])
  useFecharAoInteragirFora(containerRef, aberto, fechar)

  if (!usuario) return null

  const aoSair = () => {
    fechar()
    sair()
  }

  return (
    <div className={styles.container} ref={containerRef}>
      <button
        type="button"
        className={styles.gatilho}
        aria-label="Menu do usuário"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={menuId}
        onClick={() => setAberto((atual) => !atual)}
      >
        <Icone nome="usuario" tamanho={32} />
      </button>

      {aberto && (
        <div id={menuId} className={styles.menu} role="menu" aria-label="Menu do usuário">
          <p className={styles.email} title={usuario.email}>
            {usuario.email}
          </p>
          <button type="button" role="menuitem" className={styles.item} aria-disabled="true">
            <Icone nome="pessoa" tamanho={18} />
            Perfil
          </button>
          <button type="button" role="menuitem" className={styles.item} onClick={aoSair}>
            <Icone nome="sair" tamanho={18} />
            Sair
          </button>
        </div>
      )}
    </div>
  )
}
