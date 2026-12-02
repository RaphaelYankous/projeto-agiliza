import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Carregando } from '../../components/Carregando'
import { EstadoVazio } from '../../components/EstadoVazio'
import { Icone, type NomeIcone } from '../../components/Icone'
import { StatusAtendimento } from '../../components/StatusAtendimento'
import { consultarMinhaAgenda, type AgendaDoDia } from '../../services/agendaProfissionalService'
import { STATUS_AGENDAMENTO } from '../../services/agendamentosService'
import styles from './HojeProfissional.module.css'

function dataIso(data: Date) {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`
}

function saudacao(hora: number) {
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

type Estado = { status: 'carregando' } | { status: 'pronto'; agenda: AgendaDoDia } | { status: 'erro' }

function Indicador({ icone, valor, rotulo, destaque = false }: { icone: NomeIcone; valor: string; rotulo: string; destaque?: boolean }) {
  return (
    <div className={[styles.indicador, destaque ? styles.destaque : ''].join(' ')}>
      <span className={styles.indicadorIcone} aria-hidden="true"><Icone nome={icone} tamanho={18} /></span>
      <strong>{valor}</strong>
      <span>{rotulo}</span>
    </div>
  )
}

/** Resumo do dia do profissional: indicadores e linha do tempo dos atendimentos de hoje. */
export function HojeProfissional() {
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' })
  const agora = new Date()

  useEffect(() => {
    let cancelado = false
    consultarMinhaAgenda(dataIso(new Date()))
      .then((agenda) => { if (!cancelado) setEstado({ status: 'pronto', agenda }) })
      .catch(() => { if (!cancelado) setEstado({ status: 'erro' }) })
    return () => { cancelado = true }
  }, [])

  const dataExtenso = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(agora)
  const horaAtual = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`

  let conteudo
  if (estado.status === 'carregando') {
    conteudo = <Carregando texto="Carregando sua agenda de hoje…" variante="agenda" quantidade={3} />
  } else if (estado.status === 'erro') {
    conteudo = (
      <EstadoVazio icone="agenda" titulo="Não foi possível carregar a agenda de hoje." compacto
        acao={<Link to="/agenda" className={styles.linkAcao}>Abrir agenda completa</Link>} />
    )
  } else {
    const ativos = estado.agenda.agendamentos
      .filter((item) => item.status !== STATUS_AGENDAMENTO.CANCELADO)
      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
    const concluidos = ativos.filter((item) => item.status === STATUS_AGENDAMENTO.CONCLUIDO).length
    const proximo = ativos.find((item) => item.status === STATUS_AGENDAMENTO.PENDENTE && item.horaFim.slice(0, 5) > horaAtual)
    conteudo = (
      <>
        <div className={styles.indicadores}>
          <Indicador icone="agenda" valor={String(ativos.length)} rotulo="atendimentos hoje" />
          <Indicador icone="relogio" valor={proximo ? proximo.horaInicio.slice(0, 5) : '—'} rotulo={proximo ? `próximo: ${proximo.cliente}` : 'sem próximos hoje'} destaque={!!proximo} />
          <Indicador icone="confirmar" valor={String(concluidos)} rotulo="concluídos" />
        </div>
        {ativos.length === 0 ? (
          <EstadoVazio icone="agenda" titulo="Nenhum atendimento hoje" compacto>
            Aproveite para revisar sua disponibilidade da semana.
          </EstadoVazio>
        ) : (
          <ol className={styles.linhaDoTempo}>
            {ativos.map((item, indice) => {
              const passou = item.horaFim.slice(0, 5) <= horaAtual
              return (
                <motion.li
                  key={item.id}
                  className={[styles.evento, passou ? styles.passou : '', item === proximo ? styles.agora : ''].join(' ')}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: indice * 0.05 }}
                >
                  <span className={styles.hora}>{item.horaInicio.slice(0, 5)}</span>
                  <span className={styles.marcador} aria-hidden="true" />
                  <div className={styles.eventoCorpo}>
                    <strong>{item.cliente}</strong>
                    <span>{item.servico} · até {item.horaFim.slice(0, 5)}</span>
                  </div>
                  <StatusAtendimento status={item.status} />
                </motion.li>
              )
            })}
          </ol>
        )}
      </>
    )
  }

  return (
    <section className={styles.hoje} aria-labelledby="titulo-hoje">
      <div className={styles.cabecalho}>
        <div>
          <p className={styles.data}>{dataExtenso}</p>
          <h2 id="titulo-hoje" className={styles.titulo}>{saudacao(agora.getHours())}! Este é o seu dia.</h2>
        </div>
        <Link to="/agenda" className={styles.linkAcao}>
          Ver agenda <Icone nome="seta-direita" tamanho={16} />
        </Link>
      </div>
      {conteudo}
    </section>
  )
}
