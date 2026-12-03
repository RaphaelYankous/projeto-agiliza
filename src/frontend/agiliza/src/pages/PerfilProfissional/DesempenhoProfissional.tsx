import { useEffect, useState } from 'react'
import { CartaoKpi } from '../../components/Graficos'
import { buscarMinhasEstatisticas, ultimosDias, variacao, type EstatisticasProfissional } from '../../services/estatisticasService'
import { formatarNota, formatarPreco } from '../../utils/formatacao'
import styles from './DesempenhoProfissional.module.css'

/** Desempenho do profissional nos últimos 30 dias, comparado aos 30 anteriores. */
export function DesempenhoProfissional() {
  const [dados, setDados] = useState<EstatisticasProfissional | null>(null)

  useEffect(() => {
    let ativo = true
    buscarMinhasEstatisticas(ultimosDias(30))
      .then((resposta) => { if (ativo) setDados(resposta) })
      .catch(() => {})
    return () => { ativo = false }
  }, [])

  if (!dados) return null
  const porcentagem = (valor: number | null) => (valor === null ? '—' : `${Math.round(valor * 100)}%`)

  return (
    <section className={styles.desempenho} aria-labelledby="titulo-desempenho-profissional">
      <h2 id="titulo-desempenho-profissional">Seu desempenho <small>últimos 30 dias</small></h2>
      <div className={styles.grade}>
        <CartaoKpi destaque rotulo="Atendimentos" icone="tesoura" valor={String(dados.atendimentos)}
          variacao={variacao(dados.atendimentos, dados.anterior.atendimentos)} serie={dados.serie.map((p) => p.concluidos)} />
        <CartaoKpi rotulo="Faturamento gerado" icone="grafico" valor={formatarPreco(dados.faturamento)}
          variacao={variacao(dados.faturamento, dados.anterior.faturamento)} />
        <CartaoKpi rotulo="Ocupação da agenda" icone="relogio" valor={porcentagem(dados.ocupacao)}
          variacao={dados.ocupacao !== null && dados.anterior.ocupacao ? variacao(dados.ocupacao, dados.anterior.ocupacao) : undefined}
          detalhe="dos horários disponíveis" />
        <CartaoKpi rotulo="Nota média" icone="estrela" valor={dados.notaMedia !== null ? `${formatarNota(dados.notaMedia)} ★` : '—'}
          detalhe={`${dados.totalAvaliacoes} avaliações no período`} />
      </div>
    </section>
  )
}
