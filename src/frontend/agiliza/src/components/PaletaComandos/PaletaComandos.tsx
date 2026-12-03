import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router'
import { useAuth } from '../../contexts/AuthContext'
import { useTema } from '../../contexts/TemaContext'
import { CAMINHO_PERFIL } from '../../routes/caminhoPerfil'
import { MENU_POR_PERFIL } from '../../routes/menuPorPerfil'
import { Icone, type NomeIcone } from '../Icone'
import styles from './PaletaComandos.module.css'

type Comando = {
  id: string
  rotulo: string
  descricao?: string
  icone: NomeIcone
  grupo: 'Ir para' | 'Ações'
  executar: () => void
}

function normalizar(texto: string) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

const ehMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

/** Botão de busca rápida + paleta de comandos (Ctrl/⌘ + K) para navegar sem o mouse. */
export function PaletaComandos() {
  const { usuario, sair } = useAuth()
  const { tema, alternar } = useTema()
  const navigate = useNavigate()
  const [aberta, setAberta] = useState(false)
  const [busca, setBusca] = useState('')
  const [ativo, setAtivo] = useState(0)
  const campoRef = useRef<HTMLInputElement>(null)
  const listaId = useId()

  useEffect(() => {
    function aoTeclar(evento: globalThis.KeyboardEvent) {
      if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') {
        evento.preventDefault()
        setBusca('')
        setAtivo(0)
        setAberta((atual) => !atual)
      }
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [])

  const comandos = useMemo<Comando[]>(() => {
    if (!usuario) return []
    const fechar = () => setAberta(false)
    const ir = (caminho: string) => () => {
      fechar()
      navigate(caminho)
    }
    const navegacao: Comando[] = MENU_POR_PERFIL[usuario.perfil]
      .filter((item) => item.caminho)
      .map((item) => ({
        id: item.caminho!,
        rotulo: item.rotulo,
        descricao: item.descricao,
        icone: item.icone,
        grupo: 'Ir para',
        executar: ir(item.caminho!),
      }))
    const perfil = CAMINHO_PERFIL[usuario.perfil]
    if (perfil) navegacao.push({ id: perfil, rotulo: 'Meu perfil', icone: 'pessoa', grupo: 'Ir para', executar: ir(perfil) })
    navegacao.push({ id: '/fale-conosco', rotulo: 'Fale conosco', icone: 'email', grupo: 'Ir para', executar: ir('/fale-conosco') })
    const acoes: Comando[] = [
      {
        id: 'tema',
        rotulo: tema === 'escuro' ? 'Usar tema claro' : 'Usar tema escuro',
        icone: tema === 'escuro' ? 'sol' : 'lua',
        grupo: 'Ações',
        executar: () => {
          alternar()
          fechar()
        },
      },
      {
        id: 'sair',
        rotulo: 'Sair da conta',
        icone: 'sair',
        grupo: 'Ações',
        executar: () => {
          fechar()
          sair()
          navigate('/login', { replace: true })
        },
      },
    ]
    return [...navegacao, ...acoes]
  }, [usuario, navigate, tema, alternar, sair])

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim())
    if (!termo) return comandos
    return comandos.filter((comando) => normalizar(`${comando.rotulo} ${comando.descricao ?? ''}`).includes(termo))
  }, [busca, comandos])

  if (!usuario) return null

  function aoTeclarNaLista(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === 'ArrowDown') {
      evento.preventDefault()
      setAtivo((atual) => (filtrados.length ? (atual + 1) % filtrados.length : 0))
    } else if (evento.key === 'ArrowUp') {
      evento.preventDefault()
      setAtivo((atual) => (filtrados.length ? (atual - 1 + filtrados.length) % filtrados.length : 0))
    } else if (evento.key === 'Enter') {
      evento.preventDefault()
      filtrados[ativo]?.executar()
    } else if (evento.key === 'Escape') {
      setAberta(false)
    }
  }

  let grupoAnterior = ''

  return (
    <>
      <button type="button" className={styles.gatilho} onClick={() => { setBusca(''); setAtivo(0); setAberta(true) }} aria-label="Busca rápida">
        <Icone nome="buscar" tamanho={16} />
        <span className={styles.gatilhoTexto}>Buscar ou ir para…</span>
        <kbd className={styles.atalho}>{ehMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>

      {createPortal(
      <AnimatePresence>
        {aberta && (
          <motion.div
            className={styles.sobreposicao}
            onClick={() => setAberta(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Busca rápida"
              className={styles.caixa}
              onClick={(evento) => evento.stopPropagation()}
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <div className={styles.campo}>
                <Icone nome="buscar" tamanho={18} />
                <input
                  ref={campoRef}
                  autoFocus
                  value={busca}
                  onChange={(evento) => {
                    setBusca(evento.target.value)
                    setAtivo(0)
                  }}
                  onKeyDown={aoTeclarNaLista}
                  placeholder="Para onde você quer ir?"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listaId}
                  aria-activedescendant={filtrados[ativo] ? `${listaId}-${ativo}` : undefined}
                />
                <kbd className={styles.atalho}>Esc</kbd>
              </div>
              <ul id={listaId} role="listbox" className={styles.lista}>
                {filtrados.length === 0 && <li className={styles.nada}>Nada encontrado para “{busca}”.</li>}
                {filtrados.map((comando, indice) => {
                  const mostrarGrupo = comando.grupo !== grupoAnterior
                  grupoAnterior = comando.grupo
                  return (
                    <li key={comando.id} role="presentation">
                      {mostrarGrupo && <p className={styles.grupo}>{comando.grupo}</p>}
                      <div
                        id={`${listaId}-${indice}`}
                        role="option"
                        aria-selected={indice === ativo}
                        className={[styles.opcao, indice === ativo ? styles.opcaoAtiva : ''].join(' ')}
                        onMouseEnter={() => setAtivo(indice)}
                        onClick={comando.executar}
                      >
                        <span className={styles.opcaoIcone}>
                          <Icone nome={comando.icone} tamanho={18} />
                        </span>
                        <span className={styles.opcaoTextos}>
                          <strong>{comando.rotulo}</strong>
                          {comando.descricao && <small>{comando.descricao}</small>}
                        </span>
                        {indice === ativo && <Icone nome="seta-direita" tamanho={16} />}
                      </div>
                    </li>
                  )
                })}
              </ul>
              <footer className={styles.rodape}>
                <span><kbd>↑</kbd><kbd>↓</kbd> navegar</span>
                <span><kbd>Enter</kbd> abrir</span>
              </footer>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </>
  )
}
