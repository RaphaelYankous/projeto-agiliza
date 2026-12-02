import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, type FormEvent } from 'react'
import { ActionButton } from '../ActionButton'
import { Carregando } from '../Carregando'
import { EstadoVazio } from '../EstadoVazio'
import { Icone } from '../Icone'
import { avisar } from '../../services/aviso'
import {
  listarAvaliacoesDoEstabelecimento,
  responderAvaliacao,
  type AvaliacaoPublica,
  type PaginaAvaliacoes,
} from '../../services/avaliacoesPublicasService'
import { formatarNota, formatarTempoRelativo } from '../../utils/formatacao'
import styles from './Avaliacoes.module.css'

const POR_PAGINA = 5

export function Estrelas({ nota, tamanho = 16 }: { nota: number; tamanho?: number }) {
  return (
    <span className={styles.estrelas} aria-label={`${formatarNota(nota)} de 5 estrelas`} role="img">
      {[1, 2, 3, 4, 5].map((posicao) => (
        <span key={posicao} className={posicao <= Math.round(nota) ? styles.cheia : styles.vazia}>
          <Icone nome="estrela" tamanho={tamanho} preenchido />
        </span>
      ))}
    </span>
  )
}

function Resumo({ pagina }: { pagina: PaginaAvaliacoes }) {
  return (
    <div className={styles.resumo}>
      <div className={styles.media}>
        <strong>{pagina.media !== null ? formatarNota(pagina.media) : '—'}</strong>
        <Estrelas nota={pagina.media ?? 0} tamanho={18} />
        <span>{pagina.total} {pagina.total === 1 ? 'avaliação' : 'avaliações'}</span>
      </div>
      <ul className={styles.distribuicao} aria-label="Distribuição das notas">
        {(['5', '4', '3', '2', '1'] as const).map((nota) => {
          const quantidade = pagina.distribuicao[nota] ?? 0
          const parte = pagina.total ? (quantidade / pagina.total) * 100 : 0
          return (
            <li key={nota}>
              <span>{nota}</span>
              <Icone nome="estrela" tamanho={12} preenchido />
              <span className={styles.barra}>
                <motion.span initial={{ width: 0 }} animate={{ width: `${parte}%` }} transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }} />
              </span>
              <small>{quantidade}</small>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function FormularioResposta({ avaliacao, aoSalvar, aoCancelar }: { avaliacao: AvaliacaoPublica; aoSalvar: (atualizada: AvaliacaoPublica) => void; aoCancelar: () => void }) {
  const [texto, setTexto] = useState(avaliacao.resposta ?? '')
  const [salvando, setSalvando] = useState(false)

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (!texto.trim()) return
    setSalvando(true)
    try {
      aoSalvar(await responderAvaliacao(avaliacao.id, texto.trim()))
      avisar.sucesso('Resposta publicada', 'O cliente foi avisado.')
    } catch {
      avisar.erro('Não foi possível publicar a resposta.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form className={styles.formResposta} onSubmit={(evento) => void enviar(evento)}>
      <label htmlFor={`resposta-${avaliacao.id}`}>Sua resposta pública</label>
      <textarea
        id={`resposta-${avaliacao.id}`}
        value={texto}
        maxLength={500}
        rows={3}
        autoFocus
        onChange={(evento) => setTexto(evento.target.value)}
        placeholder={`Agradeça ${avaliacao.cliente.split(' ')[0]} pela visita…`}
      />
      <div className={styles.formAcoes}>
        <small>{texto.length}/500</small>
        <ActionButton variant="outline" onClick={aoCancelar} disabled={salvando}>Cancelar</ActionButton>
        <ActionButton type="submit" loading={salvando} loadingText="Publicando…" disabled={!texto.trim()}>Publicar resposta</ActionButton>
      </div>
    </form>
  )
}

function ItemAvaliacao({ avaliacao, gestor, aoAtualizar }: { avaliacao: AvaliacaoPublica; gestor: boolean; aoAtualizar: (item: AvaliacaoPublica) => void }) {
  const [respondendo, setRespondendo] = useState(false)
  return (
    <motion.li layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={styles.item}>
      <div className={styles.itemTopo}>
        <span className={styles.avatar} aria-hidden="true">{avaliacao.cliente.charAt(0)}</span>
        <div className={styles.itemQuem}>
          <strong>{avaliacao.cliente}</strong>
          <span>
            <Estrelas nota={avaliacao.nota} tamanho={13} />
            <small>{formatarTempoRelativo(avaliacao.createdAt)}</small>
          </span>
        </div>
      </div>
      {avaliacao.comentario && <p className={styles.comentario}>{avaliacao.comentario}</p>}
      {(avaliacao.servico || avaliacao.profissional) && (
        <p className={styles.detalhe}>
          <Icone nome="tesoura" tamanho={13} /> {[avaliacao.servico, avaliacao.profissional && `com ${avaliacao.profissional}`].filter(Boolean).join(' ')}
        </p>
      )}
      {avaliacao.resposta && !respondendo && (
        <div className={styles.resposta}>
          <strong><Icone nome="loja" tamanho={14} /> Resposta do estabelecimento</strong>
          <p>{avaliacao.resposta}</p>
        </div>
      )}
      {gestor && !respondendo && (
        <button type="button" className={styles.botaoResponder} onClick={() => setRespondendo(true)}>
          <Icone nome={avaliacao.resposta ? 'lapis' : 'email'} tamanho={14} />
          {avaliacao.resposta ? 'Editar resposta' : 'Responder'}
        </button>
      )}
      <AnimatePresence>
        {respondendo && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <FormularioResposta
              avaliacao={avaliacao}
              aoCancelar={() => setRespondendo(false)}
              aoSalvar={(atualizada) => { aoAtualizar(atualizada); setRespondendo(false) }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  )
}

type Estado = { status: 'carregando' } | { status: 'erro' } | { status: 'pronto'; pagina: PaginaAvaliacoes; itens: AvaliacaoPublica[] }

/** Resumo de notas + lista paginada de avaliações. Com `gestor`, permite responder. */
export function Avaliacoes({ estabelecimentoId, gestor = false, filtro = 'todas' }: { estabelecimentoId: string; gestor?: boolean; filtro?: 'todas' | 'sem-resposta' }) {
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' })
  const [carregandoMais, setCarregandoMais] = useState(false)

  useEffect(() => {
    let cancelado = false
    listarAvaliacoesDoEstabelecimento(estabelecimentoId, 1, POR_PAGINA)
      .then((pagina) => { if (!cancelado) setEstado({ status: 'pronto', pagina, itens: pagina.itens }) })
      .catch(() => { if (!cancelado) setEstado({ status: 'erro' }) })
    return () => { cancelado = true }
  }, [estabelecimentoId])

  if (estado.status === 'carregando') return <Carregando texto="Carregando avaliações…" variante="lista" quantidade={2} />
  if (estado.status === 'erro') return <EstadoVazio icone="estrela" titulo="Não foi possível carregar as avaliações." compacto />

  const { pagina, itens } = estado
  if (pagina.total === 0) {
    return (
      <EstadoVazio icone="estrela" titulo="Ainda sem avaliações" compacto>
        {gestor ? 'Assim que os clientes avaliarem os atendimentos, as notas aparecem aqui.' : 'Seja o primeiro a avaliar depois do seu atendimento.'}
      </EstadoVazio>
    )
  }

  const visiveis = filtro === 'sem-resposta' ? itens.filter((item) => !item.resposta) : itens
  const temMais = itens.length < pagina.total

  async function carregarMais() {
    if (estado.status !== 'pronto') return
    setCarregandoMais(true)
    try {
      const proxima = await listarAvaliacoesDoEstabelecimento(estabelecimentoId, Math.floor(itens.length / POR_PAGINA) + 1, POR_PAGINA)
      setEstado({ status: 'pronto', pagina: proxima, itens: [...itens, ...proxima.itens.filter((novo) => !itens.some((item) => item.id === novo.id))] })
    } catch {
      avisar.erro('Não foi possível carregar mais avaliações.')
    } finally {
      setCarregandoMais(false)
    }
  }

  function atualizar(atualizada: AvaliacaoPublica) {
    setEstado({ status: 'pronto', pagina, itens: itens.map((item) => (item.id === atualizada.id ? atualizada : item)) })
  }

  return (
    <div className={styles.avaliacoes}>
      <Resumo pagina={pagina} />
      {visiveis.length === 0 ? (
        <EstadoVazio icone="confirmar" titulo="Tudo respondido por aqui" compacto>Nenhuma avaliação carregada está sem resposta.</EstadoVazio>
      ) : (
        <ul className={styles.lista}>
          {visiveis.map((avaliacao) => (
            <ItemAvaliacao key={avaliacao.id} avaliacao={avaliacao} gestor={gestor} aoAtualizar={atualizar} />
          ))}
        </ul>
      )}
      {temMais && (
        <ActionButton variant="outline" onClick={() => void carregarMais()} loading={carregandoMais} loadingText="Carregando…">
          Ver mais avaliações
        </ActionButton>
      )}
    </div>
  )
}
