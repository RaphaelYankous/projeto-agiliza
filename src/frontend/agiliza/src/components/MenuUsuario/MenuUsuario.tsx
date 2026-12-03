import { useCallback, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../contexts/AuthContext'
import { useFotoPerfil } from '../../contexts/FotoPerfilContext'
import { useFecharAoInteragirFora } from '../../hooks/useFecharAoInteragirFora'
import { CAMINHO_PERFIL } from '../../routes/caminhoPerfil'
import { ROTULO_PERFIL } from '../../services/sessao'
import { Icone } from '../Icone'
import styles from './MenuUsuario.module.css'

// Perfis sem tela de perfil ficam com o item "Perfil" desabilitado.

export function MenuUsuario() {
  const { usuario, sair } = useAuth()
  const navigate = useNavigate()
  const { foto } = useFotoPerfil()
  const [aberto, setAberto] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const fechar = useCallback(() => setAberto(false), [])
  useFecharAoInteragirFora(containerRef, aberto, fechar)

  if (!usuario) return null

  const caminhoPerfil = CAMINHO_PERFIL[usuario.perfil]

  const aoSair = () => {
    fechar()
    sair()
    // Vai direto para o login: em "/" a rota mostraria a landing.
    navigate('/login', { replace: true })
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
        {foto ? (
          <img className={styles.foto} src={foto} alt="" />
        ) : (
          <span className={styles.inicial} aria-hidden="true">{usuario.email.charAt(0).toUpperCase()}</span>
        )}
      </button>

      {aberto && (
        <div id={menuId} className={styles.menu} role="menu" aria-label="Menu do usuário">
          <div className={styles.cabecalho}>
            <span>Conectado como</span>
            <strong>{ROTULO_PERFIL[usuario.perfil]}</strong>
          </div>
          {caminhoPerfil ? (
            <Link to={caminhoPerfil} role="menuitem" className={styles.item} onClick={fechar}>
              <Icone nome="pessoa" tamanho={18} />
              Perfil
            </Link>
          ) : (
            <button type="button" role="menuitem" className={styles.item} aria-disabled="true">
              <Icone nome="pessoa" tamanho={18} />
              Perfil
            </button>
          )}
          <Link to="/fale-conosco" role="menuitem" className={styles.item} onClick={fechar}>
            <Icone nome="email" tamanho={18} />
            Ajuda e suporte
          </Link>
          <div className={styles.divisor} role="separator" />
          <button type="button" role="menuitem" className={styles.item} onClick={aoSair}>
            <Icone nome="sair" tamanho={18} />
            Sair
          </button>
        </div>
      )}
    </div>
  )
}