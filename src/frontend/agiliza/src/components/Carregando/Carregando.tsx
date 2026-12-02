import type { CSSProperties } from 'react'
import styles from './Carregando.module.css'

type SkeletonProps = {
  largura?: number | string
  altura?: number | string
  redondo?: boolean
  className?: string
}

/** Bloco com brilho animado que ocupa o lugar do conteúdo enquanto ele carrega. */
export function Skeleton({ largura = '100%', altura = 14, redondo = false, className }: SkeletonProps) {
  const estilo: CSSProperties = { width: largura, height: altura }
  return <span aria-hidden="true" className={[styles.bloco, redondo ? styles.redondo : '', className ?? ''].join(' ')} style={estilo} />
}

export type VarianteCarregando = 'lista' | 'cartoes' | 'indicadores' | 'detalhe' | 'agenda' | 'formulario' | 'linha' | 'chips'

type CarregandoProps = {
  /** Texto lido por leitores de tela (e mantido para os testes). */
  texto?: string
  variante?: VarianteCarregando
  quantidade?: number
  className?: string
}

function ItemLista() {
  return (
    <div className={styles.itemLista}>
      <Skeleton largura={44} altura={44} redondo />
      <div className={styles.coluna}>
        <Skeleton largura="45%" altura={14} />
        <Skeleton largura="70%" altura={12} />
      </div>
      <Skeleton largura={72} altura={28} />
    </div>
  )
}

function Cartao() {
  return (
    <div className={styles.cartao}>
      <Skeleton altura={120} />
      <Skeleton largura="60%" altura={16} />
      <Skeleton largura="85%" altura={12} />
    </div>
  )
}

function Indicador() {
  return (
    <div className={styles.indicador}>
      <Skeleton largura={36} altura={36} />
      <Skeleton largura="50%" altura={26} />
      <Skeleton largura="75%" altura={12} />
    </div>
  )
}

function LinhaAgenda() {
  return (
    <div className={styles.linhaAgenda}>
      <Skeleton largura={52} altura={14} />
      <div className={styles.blocoAgenda}>
        <Skeleton largura="40%" altura={14} />
        <Skeleton largura="25%" altura={12} />
      </div>
    </div>
  )
}

function CampoFormulario() {
  return (
    <div className={styles.coluna}>
      <Skeleton largura={120} altura={12} />
      <Skeleton altura={44} />
    </div>
  )
}

/**
 * Estado de carregamento com skeletons no formato do conteúdo final.
 * Mantém um texto oculto (região aria-live) para leitores de tela.
 */
export function Carregando({ texto = 'Carregando…', variante = 'lista', quantidade = 3, className }: CarregandoProps) {
  const itens = Array.from({ length: quantidade }, (_, indice) => indice)
  return (
    <div aria-busy="true" aria-live="polite" className={[styles.carregando, styles[variante], className ?? ''].join(' ')}>
      <span className={styles.somenteLeitor}>{texto}</span>
      {variante === 'linha' && <Skeleton largura="40%" altura={14} />}
      {variante === 'lista' && itens.map((i) => <ItemLista key={i} />)}
      {variante === 'cartoes' && itens.map((i) => <Cartao key={i} />)}
      {variante === 'indicadores' && itens.map((i) => <Indicador key={i} />)}
      {variante === 'agenda' && itens.map((i) => <LinhaAgenda key={i} />)}
      {variante === 'formulario' && itens.map((i) => <CampoFormulario key={i} />)}
      {variante === 'chips' && itens.map((i) => <Skeleton key={i} largura={84} altura={40} className={styles.chip} />)}
      {variante === 'detalhe' && (
        <>
          <Skeleton largura="55%" altura={30} />
          <Skeleton largura="80%" altura={14} />
          <Skeleton altura={220} />
          <div className={styles.grade}>
            <Indicador />
            <Indicador />
            <Indicador />
          </div>
        </>
      )}
    </div>
  )
}
