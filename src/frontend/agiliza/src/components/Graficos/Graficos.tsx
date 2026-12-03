import { useState, type ReactNode } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts'
import type { NomeIcone } from '../Icone'
import styles from './Graficos.module.css'

const COR = {
  coral: 'var(--color-chart-1)',
  marca: 'var(--color-chart-2)',
  cinza: 'var(--color-chart-3)',
  verde: 'var(--color-chart-4)',
  ouro: 'var(--color-chart-5)',
  grade: 'var(--color-chart-grid)',
  texto: 'var(--color-text-subtle)',
}

/* ---------- Indicadores (KPI) ---------- */

type CartaoKpiProps = {
  rotulo: string
  valor: string
  /** Mantido por compatibilidade; os KPIs não exibem ícone. */
  icone?: NomeIcone
  /** Variação em relação ao período anterior (0.12 = +12%). */
  variacao?: number | null
  /** Quando subir é ruim (ex.: cancelamentos), a cor da variação inverte. */
  menorMelhor?: boolean
  detalhe?: ReactNode
  serie?: number[]
  /** Mantido por compatibilidade; todos os KPIs têm o mesmo peso visual. */
  destaque?: boolean
}

export function CartaoKpi({ rotulo, valor, variacao, menorMelhor = false, detalhe, serie }: CartaoKpiProps) {
  const temVariacao = variacao !== undefined && variacao !== null && Number.isFinite(variacao)
  const subiu = temVariacao && variacao! > 0.0005
  const caiu = temVariacao && variacao! < -0.0005
  const positivo = menorMelhor ? caiu : subiu
  const negativo = menorMelhor ? subiu : caiu
  return (
    <div className={styles.kpi}>
      <span className={styles.kpiRotulo}>{rotulo}</span>
      <strong className={styles.kpiValor}>{valor}</strong>
      <div className={styles.kpiRodape}>
        {temVariacao ? (
          <span className={[styles.variacao, positivo ? styles.positivo : '', negativo ? styles.negativo : ''].join(' ')}>
            {subiu ? '▲' : caiu ? '▼' : '•'} {Math.abs(variacao! * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
            <span className={styles.variacaoTexto}> vs. período anterior</span>
          </span>
        ) : (
          detalhe && <span className={styles.kpiDetalhe}>{detalhe}</span>
        )}
      </div>
      {serie && serie.length > 1 && <Sparkline valores={serie} />}
    </div>
  )
}

/** Faixa de indicadores num único cartão, separados por divisórias. */
export function FaixaKpis({ children }: { children: ReactNode }) {
  return <div className={styles.faixaKpis}>{children}</div>
}

function Sparkline({ valores }: { valores: number[] }) {
  const max = Math.max(...valores, 1)
  const min = Math.min(...valores, 0)
  const largura = 100
  const altura = 24
  const pontos = valores.map((valor, indice) => {
    const x = (indice / (valores.length - 1)) * largura
    const y = altura - ((valor - min) / (max - min || 1)) * (altura - 2) - 1
    return `${x.toFixed(2)},${y.toFixed(2)}`
  })
  return (
    <svg className={styles.sparkline} viewBox={`0 0 ${largura} ${altura}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pontos.join(' ')} fill="none" stroke="var(--color-chart-2)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ---------- Caixa de gráfico ---------- */

export function CaixaGrafico({ titulo, subtitulo, acao, children, className }: { titulo: string; subtitulo?: string; acao?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={[styles.caixa, className ?? ''].join(' ')} aria-label={titulo}>
      <header className={styles.caixaCabecalho}>
        <div>
          <h3>{titulo}</h3>
          {subtitulo && <p>{subtitulo}</p>}
        </div>
        {acao}
      </header>
      {children}
    </section>
  )
}

function DicaPadrao({ active, payload, label, formatadores }: TooltipContentProps<number, string> & { formatadores: Record<string, (valor: number) => string> }) {
  if (!active || !payload?.length) return null
  return (
    <div className={styles.dica}>
      {label && <strong>{label}</strong>}
      {payload.map((item) => (
        <span key={String(item.dataKey)}>
          <i style={{ background: item.color }} />
          {item.name}: {formatadores[String(item.dataKey)]?.(Number(item.value)) ?? item.value}
        </span>
      ))}
    </div>
  )
}

/* ---------- Evolução no tempo (uma métrica por vez, um eixo só) ---------- */

type SerieArea = { rotulo: string; faturamento: number; agendamentos: number }
type Metrica = 'faturamento' | 'agendamentos'

export function GraficoEvolucao({ dados, formatarValor }: { dados: SerieArea[]; formatarValor: (centavos: number) => string }) {
  const [metrica, setMetrica] = useState<Metrica>('faturamento')
  const nome = metrica === 'faturamento' ? 'Faturamento' : 'Agendamentos'
  const formatar = metrica === 'faturamento' ? formatarValor : (valor: number) => String(valor)
  return (
    <div className={styles.evolucao}>
      <div className={styles.metricas} role="radiogroup" aria-label="Métrica do gráfico">
        {(['faturamento', 'agendamentos'] as const).map((opcao) => (
          <button
            key={opcao}
            type="button"
            role="radio"
            aria-checked={metrica === opcao}
            className={metrica === opcao ? styles.metricaAtiva : ''}
            onClick={() => setMetrica(opcao)}
          >
            {opcao === 'faturamento' ? 'Faturamento' : 'Agendamentos'}
          </button>
        ))}
      </div>
      <div className={styles.areaGrafico}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={dados} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="gradEvolucao" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COR.coral} stopOpacity={0.14} />
                <stop offset="100%" stopColor={COR.coral} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={COR.grade} />
            <XAxis dataKey="rotulo" tickLine={false} axisLine={false} tick={{ fill: COR.texto, fontSize: 12 }} minTickGap={28} />
            <YAxis tickLine={false} axisLine={false} width={metrica === 'faturamento' ? 64 : 32} allowDecimals={false} tick={{ fill: COR.texto, fontSize: 12 }} tickFormatter={formatar} />
            <Tooltip
              cursor={{ stroke: 'var(--color-border-strong)', strokeWidth: 1 }}
              content={(props) => <DicaPadrao {...(props as TooltipContentProps<number, string>)} formatadores={{ [metrica]: formatar }} />}
            />
            <Area type="monotone" dataKey={metrica} name={nome} stroke={COR.coral} strokeWidth={2} fill="url(#gradEvolucao)" activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--color-surface)' }} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/* ---------- Ranking em barras finas (HTML) ---------- */

export function GraficoRanking({ dados, formatarValor }: { dados: { nome: string; quantidade: number; faturamento: number }[]; formatarValor: (centavos: number) => string }) {
  const maior = Math.max(1, ...dados.map((item) => item.quantidade))
  return (
    <ol className={styles.barras}>
      {dados.map((item) => (
        <li key={item.nome} title={`${item.nome}: ${item.quantidade} atendimento(s) · ${formatarValor(item.faturamento)}`}>
          <div className={styles.barrasTopo}>
            <span>{item.nome}</span>
            <span className={styles.barrasValor}>
              {item.quantidade}
              <small>{formatarValor(item.faturamento)}</small>
            </span>
          </div>
          <div className={styles.barrasTrilho} aria-hidden="true">
            <span style={{ width: `${(item.quantidade / maior) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  )
}

/* ---------- Rosca: distribuição por status ---------- */

export function GraficoRosca({ dados, centro }: { dados: { nome: string; valor: number; cor: 'coral' | 'marca' | 'ouro' | 'verde' | 'cinza' }[]; centro: { valor: string; rotulo: string } }) {
  const total = dados.reduce((soma, item) => soma + item.valor, 0)
  return (
    <div className={styles.rosca}>
      <div className={styles.roscaGrafico}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={total ? dados : [{ nome: 'Sem dados', valor: 1, cor: 'cinza' }]} dataKey="valor" nameKey="nome" innerRadius="76%" outerRadius="100%" paddingAngle={total ? 1.5 : 0} stroke="var(--color-surface)" strokeWidth={2} startAngle={90} endAngle={-270} isAnimationActive={false}>
              {(total ? dados : [{ cor: 'cinza' as const }]).map((item, indice) => (
                <Cell key={indice} fill={total ? COR[item.cor] : 'var(--color-neutral-200)'} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className={styles.roscaCentro}>
          <strong>{centro.valor}</strong>
          <span>{centro.rotulo}</span>
        </div>
      </div>
      <ul className={styles.legenda}>
        {dados.map((item) => (
          <li key={item.nome}>
            <i style={{ background: COR[item.cor] }} />
            <span>{item.nome}</span>
            <strong>{item.valor}</strong>
            <small>{total ? `${Math.round((item.valor / total) * 100)}%` : '0%'}</small>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- Mapa de calor: dia da semana × hora (rampa de um tom) ---------- */

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function MapaCalor({ dados }: { dados: { diaSemana: number; hora: number; quantidade: number }[] }) {
  const horas = dados.length
    ? Array.from({ length: Math.max(...dados.map((d) => d.hora)) - Math.min(...dados.map((d) => d.hora)) + 1 }, (_, i) => Math.min(...dados.map((d) => d.hora)) + i)
    : Array.from({ length: 11 }, (_, i) => 9 + i)
  const max = Math.max(1, ...dados.map((d) => d.quantidade))
  const valor = (dia: number, hora: number) => dados.find((d) => d.diaSemana === dia && d.hora === hora)?.quantidade ?? 0
  const pico = dados.reduce<(typeof dados)[number] | null>((melhor, atual) => (!melhor || atual.quantidade > melhor.quantidade ? atual : melhor), null)

  return (
    <div className={styles.mapa}>
      <div className={styles.mapaGrade} style={{ gridTemplateColumns: `32px repeat(${horas.length}, minmax(18px, 1fr))` }} role="table" aria-label="Agendamentos por dia e hora">
        <span />
        {horas.map((hora) => <span key={hora} className={styles.mapaHora}>{hora}h</span>)}
        {[1, 2, 3, 4, 5, 6, 0].map((dia) => (
          <div key={dia} className={styles.mapaLinha} role="row">
            <span className={styles.mapaDia} role="rowheader">{DIAS_CURTOS[dia]}</span>
            {horas.map((hora) => {
              const quantidade = valor(dia, hora)
              const intensidade = quantidade / max
              return (
                <span
                  key={hora}
                  role="cell"
                  className={styles.mapaCelula}
                  style={{ background: quantidade ? `color-mix(in srgb, var(--color-seq-5) ${Math.round(12 + intensidade * 88)}%, var(--color-seq-1))` : undefined }}
                  title={`${DIAS_CURTOS[dia]} ${hora}h: ${quantidade} agendamento(s)`}
                />
              )
            })}
          </div>
        ))}
      </div>
      <div className={styles.mapaRodape}>
        {pico && pico.quantidade > 0 ? (
          <p className={styles.mapaPico}>
            Pico: <strong>{DIAS_CURTOS[pico.diaSemana]} às {pico.hora}h</strong>
          </p>
        ) : <span />}
        <span className={styles.escala} aria-hidden="true">
          Menos <i /> Mais
        </span>
      </div>
    </div>
  )
}

/* ---------- Seletor de período ---------- */

const PERIODOS = [
  { dias: 7, rotulo: '7 dias' },
  { dias: 30, rotulo: '30 dias' },
  { dias: 90, rotulo: '90 dias' },
] as const

export function SeletorPeriodo({ dias, aoAlterar }: { dias: number; aoAlterar: (dias: number) => void }) {
  return (
    <div className={styles.periodo} role="radiogroup" aria-label="Período">
      {PERIODOS.map((opcao) => (
        <button
          key={opcao.dias}
          type="button"
          role="radio"
          aria-checked={dias === opcao.dias}
          className={dias === opcao.dias ? styles.periodoAtivo : ''}
          onClick={() => aoAlterar(opcao.dias)}
        >
          {opcao.rotulo}
        </button>
      ))}
    </div>
  )
}
