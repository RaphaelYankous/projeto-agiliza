import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useFecharAoInteragirFora } from '../../hooks/useFecharAoInteragirFora'
import {
  listarNotificacoes,
  marcarNotificacaoComoLida,
  marcarTodasComoLidas,
  type Notificacao,
} from '../../services/notificacoesService'
import { formatarTempoRelativo } from '../../utils/formatacao'
import { Icone, type NomeIcone } from '../Icone'
import styles from './CentralNotificacoes.module.css'

const INTERVALO_ATUALIZACAO_MS = 60_000

const ICONE_POR_TIPO: Record<string, NomeIcone> = {
  agendamento_criado: 'agenda',
  agendamento_cancelado: 'erro',
  lembrete: 'relogio',
  avaliacao_recebida: 'estrela',
  resposta_avaliacao: 'email',
}

function ehHoje(iso: string) {
  return new Date(iso).toDateString() === new Date().toDateString()
}

/** Sino com contador de não lidas e painel agrupado (Hoje / Anteriores). Atualiza a cada minuto. */
export function CentralNotificacoes() {
  const { usuario } = useAuth()
  const [aberta, setAberta] = useState(false)
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([])
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let ativo = true
    const carregar = () => {
      listarNotificacoes()
        .then((lista) => { if (ativo) setNotificacoes(lista) })
        .catch(() => { if (ativo) setNotificacoes((atuais) => atuais) })
    }
    carregar()
    const intervalo = window.setInterval(() => {
      if (document.visibilityState === 'visible') carregar()
    }, INTERVALO_ATUALIZACAO_MS)
    return () => {
      ativo = false
      window.clearInterval(intervalo)
    }
  }, [usuario])

  const fechar = useCallback(() => setAberta(false), [])
  useFecharAoInteragirFora(containerRef, aberta, fechar)

  const naoLidas = notificacoes.filter((item) => !item.lida).length

  function marcar(item: Notificacao) {
    if (item.lida) return
    void marcarNotificacaoComoLida(item.id).catch(() => {})
    setNotificacoes((atuais) => atuais.map((atual) => (atual.id === item.id ? { ...atual, lida: true } : atual)))
  }

  function marcarTodas() {
    void marcarTodasComoLidas().catch(() => {})
    setNotificacoes((atuais) => atuais.map((atual) => ({ ...atual, lida: true })))
  }

  const grupos = [
    { titulo: 'Hoje', itens: notificacoes.filter((item) => item.criadaEm && ehHoje(item.criadaEm)) },
    { titulo: 'Anteriores', itens: notificacoes.filter((item) => !item.criadaEm || !ehHoje(item.criadaEm)) },
  ].filter((grupo) => grupo.itens.length > 0)

  return (
    <div className={styles.notificacoes} ref={containerRef}>
      <button
        type="button"
        className={styles.sino}
        aria-label="Notificações"
        aria-expanded={aberta}
        onClick={() => setAberta((atual) => !atual)}
      >
        <Icone nome="sino" tamanho={24} />
        <AnimatePresence>
          {naoLidas > 0 && (
            <motion.span
              key="ponto"
              className={styles.pontoNotificacao}
              aria-hidden="true"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            >
              {naoLidas > 9 ? '9+' : naoLidas}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {aberta && (
          <motion.div
            className={styles.painelNotificacoes}
            role="region"
            aria-label="Notificações"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
          >
            <div className={styles.cabecalho}>
              <strong>Notificações</strong>
              {naoLidas > 0 && (
                <button type="button" className={styles.marcarTodas} onClick={marcarTodas}>
                  Marcar todas como lidas
                </button>
              )}
            </div>
            {notificacoes.length === 0 ? (
              <div className={styles.vazio}>
                <span aria-hidden="true"><Icone nome="sino" tamanho={22} /></span>
                <p>Você não tem notificações novas.</p>
              </div>
            ) : (
              <div className={styles.rolagem}>
                {grupos.map((grupo) => (
                  <div key={grupo.titulo}>
                    <p className={styles.grupo}>{grupo.titulo}</p>
                    <ul>
                      {grupo.itens.map((item) => (
                        <li key={item.id} className={item.lida ? styles.notificacaoLida : ''}>
                          <button type="button" onClick={() => marcar(item)}>
                            <span className={styles.icone} aria-hidden="true">
                              <Icone nome={ICONE_POR_TIPO[item.tipo] ?? 'sino'} tamanho={16} />
                            </span>
                            <span className={styles.textos}>
                              <strong>{item.titulo}</strong>
                              <span>{item.mensagem}</span>
                              {item.criadaEm && <small>{formatarTempoRelativo(item.criadaEm)}</small>}
                            </span>
                            {!item.lida && <span className={styles.bolinha} aria-label="Não lida" />}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
