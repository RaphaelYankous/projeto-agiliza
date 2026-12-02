import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { useAuth } from '../../contexts/AuthContext'
import { useFecharAoInteragirFora } from '../../hooks/useFecharAoInteragirFora'
import { MENU_POR_PERFIL } from '../../routes/menuPorPerfil'
import { Icone } from '../Icone'
import { Marca } from '../Marca'
import { MenuUsuario } from '../MenuUsuario'
import { BotaoTema } from '../BotaoTema'
import { PaletaComandos } from '../PaletaComandos'
import { CentralNotificacoes } from '../CentralNotificacoes'
import styles from './AppLayout.module.css'

const CONSULTA_CELULAR = '(max-width: 768px)'

export type AvisoNavegacao = {
  tipo: 'success' | 'error'
  mensagem: string
}

function ehCelular() {
  return window.matchMedia(CONSULTA_CELULAR).matches
}

export function AppLayout() {
  const { usuario } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [celular, setCelular] = useState(ehCelular)
  const [painelAberto, setPainelAberto] = useState(() => !ehCelular())
  const painelRef = useRef<HTMLElement>(null)
  const painelId = useId()

  const avisoRecebido = (location.state as { aviso?: AvisoNavegacao } | null)?.aviso ?? null

  // Avisos que chegam pela navegação (ex.: "Serviço salvo") viram um toast.
  useEffect(() => {
    if (!avisoRecebido) return
    const exibir = avisoRecebido.tipo === 'error' ? toast.error : toast.success
    exibir(avisoRecebido.mensagem, { id: avisoRecebido.mensagem })
    // Limpa o state na URL para o aviso não voltar ao recarregar a página
    navigate(location.pathname + location.search, { replace: true, state: null })
  }, [avisoRecebido, location.pathname, location.search, navigate])

  useEffect(() => {
    const consulta = window.matchMedia(CONSULTA_CELULAR)
    const aoMudar = (evento: MediaQueryListEvent) => {
      setCelular(evento.matches)
      setPainelAberto(!evento.matches)
    }
    consulta.addEventListener('change', aoMudar)
    return () => consulta.removeEventListener('change', aoMudar)
  }, [])

  const fecharPainel = useCallback(() => setPainelAberto(false), [])
  useFecharAoInteragirFora(painelRef, celular && painelAberto, fecharPainel)

  const itens = usuario ? MENU_POR_PERFIL[usuario.perfil] : []
  const classesContainer = [styles.container, painelAberto ? '' : styles.painelFechado].join(' ')

  return (
    <div className={classesContainer}>
      {celular && painelAberto && <div className={styles.fundo} aria-hidden="true" />}

      <aside id={painelId} ref={painelRef} className={styles.painel}>
        <NavLink to="/" className={styles.logo} aria-label="Agiliza, página inicial">
          <Marca tamanho={28} />
        </NavLink>

        <nav aria-label="Menu principal">
          <ul className={styles.itens}>
            {itens.map((item) => (
              <li key={item.rotulo}>
                {item.caminho ? (
                  <NavLink
                    to={item.caminho}
                    end={item.caminho === '/' || item.caminho === '/gestor'}
                    className={({ isActive }) => [styles.item, isActive ? styles.ativo : ''].join(' ')}
                    onClick={() => celular && fecharPainel()}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId="indicador-menu"
                            className={styles.indicador}
                            transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                          />
                        )}
                        <span className={styles.itemConteudo}>
                          <Icone nome={item.icone} />
                          {item.rotulo}
                        </span>
                      </>
                    )}
                  </NavLink>
                ) : (
                  <span className={styles.item}>
                    <Icone nome={item.icone} />
                    {item.rotulo}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className={styles.principal}>
        <header className={styles.barraSuperior}>
          <div className={styles.esquerda}>
          <button
            type="button"
            className={styles.botaoMenu}
            aria-label={painelAberto ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={painelAberto}
            aria-controls={painelId}
            onClick={() => setPainelAberto((atual) => !atual)}
          >
            <Icone nome="menu" tamanho={20} />
          </button>
          <PaletaComandos />
          </div>
          <div className={styles.acoes}>
            <CentralNotificacoes />
            <BotaoTema />
            <MenuUsuario />
          </div>
        </header>

        <main className={styles.conteudo}>
          <motion.div
            key={location.pathname}
            className={styles.pagina}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}