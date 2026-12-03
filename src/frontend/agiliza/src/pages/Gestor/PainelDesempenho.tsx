import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { ActionButton } from '../../components/ActionButton'
import { Carregando } from '../../components/Carregando'
import { EstadoVazio } from '../../components/EstadoVazio'
import {
  CaixaGrafico,
  CartaoKpi,
  FaixaKpis,
  GraficoEvolucao,
  GraficoRanking,
  GraficoRosca,
  MapaCalor,
  SeletorPeriodo,
} from '../../components/Graficos'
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
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { delay: indice * 0.04, duration: 0.25, ease: [0.2, 0.7, 0.2, 1] as const },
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
        <FaixaKpis>
          <CartaoKpi rotulo="Faturamento" valor={formatarPreco(totais.faturamento)}
            variacao={variacao(totais.faturamento, anterior.faturamento)} serie={dados.serie.map((p) => p.faturamento)} />
          <CartaoKpi rotulo="Atendimentos" valor={String(totais.concluidos)}
            variacao={variacao(totais.concluidos, anterior.concluidos)} serie={dados.serie.map((p) => p.concluidos)} />
          <CartaoKpi rotulo="Ticket médio" valor={formatarPreco(totais.ticketMedio)}
            variacao={variacao(totais.ticketMedio, anterior.ticketMedio)} />
          <CartaoKpi rotulo="Avaliação média" valor={totais.notaMedia ? formatarNota(totais.notaMedia) : '—'}
            detalhe={`${totais.totalAvaliacoes} avaliações no período`}
            variacao={totais.notaMedia && anterior.notaMedia ? variacao(totais.notaMedia, anterior.notaMedia) : undefined} />
        </FaixaKpis>

        <div className={styles.linha}>
          <motion.div {...aparecer(0)}>
            <CaixaGrafico titulo="Evolução diária">
              <GraficoEvolucao
                formatarValor={formatarPrecoCompacto}
                dados={dados.serie.map((ponto) => ({ rotulo: rotuloDia(ponto.data, dados.periodo.dias), faturamento: ponto.faturamento, agendamentos: ponto.agendamentos }))}
              />
            </CaixaGrafico>
          </motion.div>
          <motion.div {...aparecer(1)}>
            <CaixaGrafico titulo="Status dos agendamentos" subtitulo={`${(totais.taxaCancelamento * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% de cancelamento`}>
              <GraficoRosca
                centro={{ valor: String(dados.status.concluidos + dados.status.pendentes + dados.status.cancelados + dados.status.naoCompareceu), rotulo: 'agendamentos' }}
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
          <motion.div {...aparecer(2)}>
            <CaixaGrafico titulo="Serviços mais procurados">
              {dados.topServicos.length ? (
                <GraficoRanking dados={dados.topServicos} formatarValor={formatarPreco} />
              ) : <p className={styles.semDados}>Nenhum serviço agendado no período.</p>}
            </CaixaGrafico>
          </motion.div>
          <motion.div {...aparecer(3)}>
            <CaixaGrafico titulo="Horários de pico">
              <MapaCalor dados={dados.mapaCalor} />
            </CaixaGrafico>
          </motion.div>
        </div>

        <div className={styles.linhaEquipe}>
          <motion.div {...aparecer(4)}>
            <CaixaGrafico titulo="Equipe" subtitulo="Ordenada por faturamento no período">
              <div className={styles.tabelaRolagem}>
                <table className={styles.tabela}>
                  <thead>
                    <tr>
                      <th scope="col">Profissional</th>
                      <th scope="col" className={styles.numero}>Atendimentos</th>
                      <th scope="col" className={styles.numero}>Nota</th>
                      <th scope="col" className={styles.numero}>Faturamento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dados.profissionais.map((profissional) => (
                      <tr key={profissional.id}>
                        <td>
                          <span className={styles.pessoa}>
                            <span className={styles.avatar} aria-hidden="true">{iniciais(profissional.nome)}</span>
                            {profissional.nome}
                          </span>
                        </td>
                        <td className={styles.numero}>{profissional.atendimentos}</td>
                        <td className={styles.numero}>
                          {profissional.notaMedia !== null ? formatarNota(profissional.notaMedia) : '—'}
                        </td>
                        <td className={styles.numero}>{formatarPreco(profissional.faturamento)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CaixaGrafico>
          </motion.div>
          <motion.div {...aparecer(5)}>
            <CaixaGrafico titulo="Clientes">
              <div className={styles.clientes}>
                <div className={styles.clientesNumeros}>
                  <div><strong>{totais.clientesRecorrentes}</strong><span><i className={styles.corRecorrente} />Recorrentes</span></div>
                  <div><strong>{totais.clientesNovos}</strong><span><i className={styles.corNovo} />Novos</span></div>
                </div>
                <div className={styles.barraClientes} aria-hidden="true">
                  <span style={{ width: `${totalClientes ? (totais.clientesRecorrentes / totalClientes) * 100 : 0}%` }} />
                </div>
                <p className={styles.dicaCliente}>
                  {totalClientes
                    ? `${Math.round((totais.clientesRecorrentes / totalClientes) * 100)}% dos clientes do período já tinham vindo antes.`
                    : 'Ainda sem clientes no período.'}
                </p>
              </div>
            </CaixaGrafico>
          </motion.div>
        </div>
      </>
    )
  }

  return (
    <section className={styles.desempenho} aria-labelledby="titulo-desempenho">
      <div className={styles.cabecalho}>
        <h2 id="titulo-desempenho">Desempenho</h2>
        <SeletorPeriodo dias={dias} aoAlterar={trocarPeriodo} />
      </div>
      {conteudo}
    </section>
  )
}
