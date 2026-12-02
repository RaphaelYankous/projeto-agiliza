import type { ReactNode } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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
import { Icone, type NomeIcone } from '../Icone'
import styles from './Graficos.module.css'

const COR = {
  coral: 'var(--color-chart-1)',
  marca: 'var(--color-chart-2)',
  ouro: 'var(--color-chart-3)',
  verde: 'var(--color-chart-4)',
  cinza: 'var(--color-chart-5)',
  grade: 'var(--color-chart-grid)',
  texto: 'var(--color-text-muted)',
}

/* ---------- Cartão de indicador (KPI) ---------- */

type CartaoKpiProps = {
  rotulo: string
  valor: string
  icone: NomeIcone
  /** Variação em relação ao período anterior (0.12 = +12%). */
  variacao?: number | null
  /** Quando subir é ruim (ex.: cancelamentos), a cor da variação inverte. */
  menorMelhor?: boolean
  detalhe?: ReactNode
  serie?: number[]
  destaque?: boolean
}

export function CartaoKpi({ rotulo, valor, icone, variacao, menorMelhor = false, detalhe, serie, destaque = false }: CartaoKpiProps) {
  const temVariacao = variacao !== undefined && variacao !== null && Number.isFinite(variacao)
  const subiu = temVariacao && variacao! > 0.0005
  const caiu = temVariacao && variacao! < -0.0005
  const positivo = menorMelhor ? caiu : subiu
  const negativo = menorMelhor ? subiu : caiu
  return (
    <div className={[styles.kpi, destaque ? styles.kpiDestaque : ''].join(' ')}>
      <div className={styles.kpiTopo}>
        <span className={styles.kpiIcone} aria-hidden="true"><Icone nome={icone} tamanho={18} /></span>
        <span className={styles.kpiRotulo}>{rotulo}</span>
      </div>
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
      {serie && serie.length > 1 && <Sparkline valores={serie} cor={destaque ? 'var(--color-white)' : COR.coral} />}
    </div>
  )
}

function Sparkline({ valores, cor }: { valores: number[]; cor: string }) {
  const max = Math.max(...valores, 1)
  const min = Math.min(...valores, 0)
  const largura = 100
  const altura = 28
  const pontos = valores.map((valor, indice) => {
    const x = (indice / (valores.length - 1)) * largura
    const y = altura - ((valor - min) / (max - min || 1)) * (altura - 2) - 1
    return `${x.toFixed(2)},${y.toFixed(2)}`
  })
  return (
    <svg className={styles.sparkline} viewBox={`0 0 ${largura} ${altura}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pontos.join(' ')} fill="none" stroke={cor} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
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

/* ---------- Área: faturamento e agendamentos no tempo ---------- */

type SerieArea = { rotulo: string; faturamento: number; agendamentos: number }

export function GraficoEvolucao({ dados, formatarValor }: { dados: SerieArea[]; formatarValor: (centavos: number) => string }) {
  return (
    <div className={styles.areaGrafico}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={dados} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="gradFaturamento" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={COR.coral} stopOpacity={0.35} />
              <stop offset="100%" stopColor={COR.coral} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradAgendamentos" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={COR.marca} stopOpacity={0.22} />
              <stop offset="100%" stopColor={COR.marca} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={COR.grade} />
          <XAxis dataKey="rotulo" tickLine={false} axisLine={false} tick={{ fill: COR.texto, fontSize: 12 }} minTickGap={24} />
          <YAxis yAxisId="valor" tickLine={false} axisLine={false} width={64} tick={{ fill: COR.texto, fontSize: 12 }} tickFormatter={formatarValor} />
          <YAxis yAxisId="qtd" orientation="right" tickLine={false} axisLine={false} width={32} allowDecimals={false} tick={{ fill: COR.texto, fontSize: 12 }} />
          <Tooltip
            cursor={{ stroke: COR.grade, strokeWidth: 2 }}
            content={(props) => <DicaPadrao {...(props as TooltipContentProps<number, string>)} formatadores={{ faturamento: formatarValor }} />}
          />
          <Area yAxisId="qtd" type="monotone" dataKey="agendamentos" name="Agendamentos" stroke={COR.marca} strokeWidth={2} fill="url(#gradAgendamentos)" />
          <Area yAxisId="valor" type="monotone" dataKey="faturamento" name="Faturamento" stroke={COR.coral} strokeWidth={2.5} fill="url(#gradFaturamento)" activeDot={{ r: 5 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ---------- Barras horizontais: ranking ---------- */

export function GraficoRanking({ dados, formatarValor }: { dados: { nome: string; quantidade: number; faturamento: number }[]; formatarValor: (centavos: number) => string }) {
  return (
    <div className={styles.rankingGrafico} style={{ height: Math.max(160, dados.length * 44) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} layout="vertical" margin={{ top: 0, right: 12, bottom: 0, left: 0 }} barCategoryGap={10}>
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="nome" width={130} tickLine={false} axisLine={false} tick={{ fill: 'var(--color-text)', fontSize: 13 }} />
          <Tooltip
            cursor={{ fill: 'var(--color-navy-soft)' }}
            content={(props) => <DicaPadrao {...(props as TooltipContentProps<number, string>)} formatadores={{ faturamento: formatarValor }} />}
          />
          <Bar dataKey="quantidade" name="Atendimentos" radius={[0, 6, 6, 0]} fill={COR.coral} background={{ fill: 'var(--color-neutral-100)', radius: 6 }} />
        </BarChart>
      </ResponsiveContainer>
    </div>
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
            <Pie data={total ? dados : [{ nome: 'Sem dados', valor: 1, cor: 'cinza' }]} dataKey="valor" nameKey="nome" innerRadius="68%" outerRadius="100%" paddingAngle={total ? 2 : 0} stroke="none" startAngle={90} endAngle={-270}>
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

/* ---------- Mapa de calor: dia da semana × hora ---------- */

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
      <div className={styles.mapaGrade} style={{ gridTemplateColumns: `40px repeat(${horas.length}, minmax(22px, 1fr))` }} role="table" aria-label="Agendamentos por dia e hora">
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
                  style={{ background: quantidade ? `color-mix(in srgb, var(--color-coral) ${Math.round(15 + intensidade * 85)}%, transparent)` : undefined }}
                  title={`${DIAS_CURTOS[dia]} ${hora}h: ${quantidade} agendamento(s)`}
                />
              )
            })}
          </div>
        ))}
      </div>
      {pico && pico.quantidade > 0 && (
        <p className={styles.mapaPico}>
          <Icone nome="raio" tamanho={14} /> Pico: <strong>{DIAS_CURTOS[pico.diaSemana]} às {pico.hora}h</strong> — reforce a equipe nesse horário.
        </p>
      )}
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
