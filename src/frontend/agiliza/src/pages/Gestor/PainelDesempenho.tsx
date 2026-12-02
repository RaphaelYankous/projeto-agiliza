import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { ActionButton } from '../../components/ActionButton'
import { Carregando } from '../../components/Carregando'
import { EstadoVazio } from '../../components/EstadoVazio'
import {
  CaixaGrafico,
  CartaoKpi,
  GraficoEvolucao,
  GraficoRanking,
  GraficoRosca,
  MapaCalor,
  SeletorPeriodo,
} from '../../components/Graficos'
import { Icone } from '../../components/Icone'
import {
  buscarEstatisticasDoEstabelecimento,
  ultimosDias,
  variacao,
  type EstatisticasEstabelecimento,
} from '../../services/estatisticasService'
import { formatarNota, formatarPreco, formatarPrecoCompacto } from '../../utils/formatacao'
import styles from './PainelDesempenho.module.css'

type Estado =
  | { status: 'carregando' }
  | { status: 'pronto'; dados: EstatisticasEstabelecimento }
  | { status: 'erro' }

function rotuloDia(iso: string, dias: number) {
  const [ano, mes, dia] = iso.split('-').map(Number)
  const data = new Date(ano, mes - 1, dia)
  return dias > 31
    ? data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
    : data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

function iniciais(nome: string) {
  return nome.split(' ').filter(Boolean).slice(0, 2).map((parte) => parte[0]?.toUpperCase()).join('')
}

const aparecer = (indice: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: indice * 0.05, duration: 0.3, ease: [0.2, 0.7, 0.2, 1] as const },
})

/** Métricas do estabelecimento (RF-012): KPIs, evolução, rankings e horários de pico. */
export function PainelDesempenho() {
  const [dias, setDias] = useState(30)
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' })
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let cancelado = false
    buscarEstatisticasDoEstabelecimento(ultimosDias(dias))
      .then((dados) => { if (!cancelado) setEstado({ status: 'pronto', dados }) })
      .catch(() => { if (!cancelado) setEstado({ status: 'erro' }) })
    return () => { cancelado = true }
  }, [dias, tentativa])

  function trocarPeriodo(novo: number) {
    if (novo === dias) return
    setEstado({ status: 'carregando' })
    setDias(novo)
  }

  let conteudo
  if (estado.status === 'carregando') {
    conteudo = (
      <>
        <Carregando texto="Carregando métricas…" variante="indicadores" quantidade={4} />
        <Carregando variante="cartoes" quantidade={2} texto="" />
      </>
    )
  } else if (estado.status === 'erro') {
    conteudo = (
      <EstadoVazio icone="grafico" titulo="Métricas indisponíveis no momento." compacto
        acao={<ActionButton variant="outline" onClick={() => { setEstado({ status: 'carregando' }); setTentativa((t) => t + 1) }}>Tentar novamente</ActionButton>} />
    )
  } else {
    const { dados } = estado
    const { totais, anterior } = dados
    const semMovimento = totais.agendamentos === 0 && totais.cancelamentos === 0
    const totalClientes = totais.clientesNovos + totais.clientesRecorrentes
    conteudo = semMovimento ? (
      <EstadoVazio icone="grafico" titulo="Sem agendamentos neste período" compacto>
        Assim que os clientes começarem a agendar, os gráficos aparecem aqui.
      </EstadoVazio>
    ) : (
      <>
        <div className={styles.kpis}>
          <motion.div {...aparecer(0)}>
            <CartaoKpi destaque rotulo="Faturamento" icone="grafico" valor={formatarPreco(totais.faturamento)}
              variacao={variacao(totais.faturamento, anterior.faturamento)} serie={dados.serie.map((p) => p.faturamento)} />
          </motion.div>
          <motion.div {...aparecer(1)}>
            <CartaoKpi rotulo="Atendimentos" icone="tesoura" valor={String(totais.concluidos)}
              variacao={variacao(totais.concluidos, anterior.concluidos)} serie={dados.serie.map((p) => p.concluidos)} />
          </motion.div>
          <motion.div {...aparecer(2)}>
            <CartaoKpi rotulo="Ticket médio" icone="presente" valor={formatarPreco(totais.ticketMedio)}
              variacao={variacao(totais.ticketMedio, anterior.ticketMedio)} />
          </motion.div>
          <motion.div {...aparecer(3)}>
            <CartaoKpi rotulo="Avaliação média" icone="estrela" valor={totais.notaMedia ? `${formatarNota(totais.notaMedia)} ★` : '—'}
              detalhe={`${totais.totalAvaliacoes} avaliações no período`}
              variacao={totais.notaMedia && anterior.notaMedia ? variacao(totais.notaMedia, anterior.notaMedia) : undefined} />
          </motion.div>
        </div>

        <div className={styles.linha}>
          <motion.div {...aparecer(4)} className={styles.largo}>
            <CaixaGrafico titulo="Evolução" subtitulo="Faturamento realizado e agendamentos por dia">
              <GraficoEvolucao
                formatarValor={formatarPrecoCompacto}
                dados={dados.serie.map((ponto) => ({ rotulo: rotuloDia(ponto.data, dados.periodo.dias), faturamento: ponto.faturamento, agendamentos: ponto.agendamentos }))}
              />
            </CaixaGrafico>
          </motion.div>
          <motion.div {...aparecer(5)}>
            <CaixaGrafico titulo="Status dos agendamentos" subtitulo={`Taxa de cancelamento: ${(totais.taxaCancelamento * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`}>
              <GraficoRosca
                centro={{ valor: String(dados.status.concluidos + dados.status.pendentes + dados.status.cancelados + dados.status.naoCompareceu), rotulo: 'no período' }}
                dados={[
                  { nome: 'Concluídos', valor: dados.status.concluidos, cor: 'verde' },
                  { nome: 'Agendados', valor: dados.status.pendentes, cor: 'marca' },
                  { nome: 'Cancelados', valor: dados.status.cancelados, cor: 'coral' },
                  { nome: 'Não compareceu', valor: dados.status.naoCompareceu, cor: 'ouro' },
                ]}
              />
            </CaixaGrafico>
          </motion.div>
        </div>

        <div className={styles.linhaMeio}>
          <motion.div {...aparecer(6)}>
            <CaixaGrafico titulo="Serviços mais procurados">
              {dados.topServicos.length ? (
                <GraficoRanking dados={dados.topServicos} formatarValor={formatarPreco} />
              ) : <p className={styles.semDados}>Nenhum serviço agendado no período.</p>}
            </CaixaGrafico>
          </motion.div>
          <motion.div {...aparecer(7)}>
            <CaixaGrafico titulo="Clientes" subtitulo="Quem voltou e quem chegou agora">
              <div className={styles.clientes}>
                <div className={styles.barraClientes} aria-hidden="true">
                  <span style={{ width: `${totalClientes ? (totais.clientesRecorrentes / totalClientes) * 100 : 0}%` }} />
                </div>
                <div className={styles.clientesNumeros}>
                  <div><strong>{totais.clientesRecorrentes}</strong><span>recorrentes</span></div>
                  <div><strong>{totais.clientesNovos}</strong><span>novos</span></div>
                </div>
                <p className={styles.dicaCliente}>
                  <Icone nome="coracao" tamanho={14} />
                  {totalClientes
                    ? `${Math.round((totais.clientesRecorrentes / totalClientes) * 100)}% dos clientes do período já tinham vindo antes.`
                    : 'Ainda sem clientes no período.'}
                </p>
              </div>
            </CaixaGrafico>
          </motion.div>
        </div>

        <div className={styles.linhaMeio}>
          <motion.div {...aparecer(8)}>
            <CaixaGrafico titulo="Ranking da equipe" subtitulo="Atendimentos concluídos no período">
              <ol className={styles.ranking}>
                {dados.profissionais.map((profissional, indice) => {
                  const maior = Math.max(1, ...dados.profissionais.map((p) => p.faturamento))
                  return (
                    <li key={profissional.id}>
                      <span className={[styles.posicao, indice < 3 ? styles[`medalha${indice + 1}`] : ''].join(' ')}>{indice + 1}</span>
                      <span className={styles.avatar} aria-hidden="true">{iniciais(profissional.nome)}</span>
                      <div className={styles.rankingCorpo}>
                        <div className={styles.rankingTopo}>
                          <strong>{profissional.nome}</strong>
                          <span>{formatarPreco(profissional.faturamento)}</span>
                        </div>
                        <div className={styles.rankingBarra}><span style={{ width: `${(profissional.faturamento / maior) * 100}%` }} /></div>
                        <small>
                          {profissional.atendimentos} atendimentos
                          {profissional.notaMedia !== null && <> · <Icone nome="estrela" tamanho={12} preenchido /> {formatarNota(profissional.notaMedia)}</>}
                        </small>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </CaixaGrafico>
          </motion.div>
          <motion.div {...aparecer(9)}>
            <CaixaGrafico titulo="Horários de pico" subtitulo="Agendamentos por dia da semana e hora">
              <MapaCalor dados={dados.mapaCalor} />
            </CaixaGrafico>
          </motion.div>
        </div>
      </>
    )
  }

  return (
    <section className={styles.desempenho} aria-labelledby="titulo-desempenho">
      <div className={styles.cabecalho}>
        <div>
          <h2 id="titulo-desempenho">Desempenho</h2>
          <p>Compare com o período anterior e descubra seus horários mais movimentados.</p>
        </div>
        <SeletorPeriodo dias={dias} aoAlterar={trocarPeriodo} />
      </div>
      {conteudo}
    </section>
  )
}
