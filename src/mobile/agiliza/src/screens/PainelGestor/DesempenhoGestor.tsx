import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated'
import { GraficoBarras } from '@/components/Graficos/GraficoBarras'
import { Bloco } from '@/components/Esqueleto/Esqueleto'
import type { NomeIcone } from '@/components/Icone/Icone'
import { SeletorSegmentado } from '@/components/SeletorSegmentado/SeletorSegmentado'
import { buscarEstatisticas, variacao, type EstatisticasEstabelecimento } from '@/services/novidadesService'
import { criarEstilos } from '@/styles/criarEstilos'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { formatarPreco, formatarPrecoCompacto } from '@/utils/formatacao'

const PERIODOS = [
  { valor: '7', rotulo: '7 dias' },
  { valor: '30', rotulo: '30 dias' },
  { valor: '90', rotulo: '90 dias' },
] as const

// O ícone e o destaque ficam na assinatura por compatibilidade; os KPIs têm o mesmo peso visual.
function Kpi({ rotulo, valor, delta, indice }: { icone?: NomeIcone; rotulo: string; valor: string; delta?: number | null; destaque?: boolean; indice: number }) {
  const styles = useEstilos()
  const temDelta = delta !== undefined && delta !== null && Number.isFinite(delta)
  const subiu = temDelta && delta! > 0.0005
  const caiu = temDelta && delta! < -0.0005
  return (
    <Animated.View entering={FadeIn.delay(indice * 40)} style={styles.kpi}>
      <Text style={styles.kpiRotulo}>{rotulo}</Text>
      <Text style={styles.kpiValor} numberOfLines={1} adjustsFontSizeToFit>{valor}</Text>
      {temDelta && (
        <Text style={[styles.delta, subiu && styles.deltaPositivo, caiu && styles.deltaNegativo]}>
          {subiu ? '▲' : caiu ? '▼' : '•'} {Math.abs(delta! * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
        </Text>
      )}
    </Animated.View>
  )
}

/** Desempenho do estabelecimento no período (RF-012), com comparação ao período anterior. */
export function DesempenhoGestor() {
  const styles = useEstilos()
  const [dias, setDias] = useState<'7' | '30' | '90'>('30')
  const [dados, setDados] = useState<EstatisticasEstabelecimento | null>(null)
  const [indisponivel, setIndisponivel] = useState(false)

  useEffect(() => {
    let ativo = true
    buscarEstatisticas(Number(dias))
      .then((resposta) => { if (ativo) { setDados(resposta); setIndisponivel(false) } })
      .catch(() => { if (ativo) setIndisponivel(true) })
    return () => { ativo = false }
  }, [dias])

  if (indisponivel && !dados) return null

  const rotuloDia = (iso: string) => {
    const [, mes, dia] = iso.split('-')
    return `${dia}/${mes}`
  }

  return (
    <View style={styles.secao}>
      <Text style={styles.titulo} accessibilityRole="header">Desempenho</Text>
      <SeletorSegmentado
        rotulo="Período do desempenho"
        opcoes={PERIODOS.map((p) => ({ valor: p.valor, rotulo: p.rotulo }))}
        valor={dias}
        aoAlterar={(novo) => { setDados(null); setDias(novo) }}
      />
      {!dados ? (
        <View style={styles.grade} accessibilityLabel="Carregando desempenho">
          {[0, 1, 2, 3].map((i) => <View key={i} style={styles.kpi}><Bloco largura={28} altura={28} /><Bloco largura="70%" altura={22} /></View>)}
        </View>
      ) : (
        <>
          <View style={styles.grade}>
            <Kpi indice={0} destaque icone="grafico" rotulo="Faturamento" valor={formatarPrecoCompacto(dados.totais.faturamento)} delta={variacao(dados.totais.faturamento, dados.anterior.faturamento)} />
            <Kpi indice={1} icone="tesoura" rotulo="Atendimentos" valor={String(dados.totais.concluidos)} delta={variacao(dados.totais.concluidos, dados.anterior.concluidos)} />
            <Kpi indice={2} icone="presente" rotulo="Ticket médio" valor={formatarPreco(dados.totais.ticketMedio)} delta={variacao(dados.totais.ticketMedio, dados.anterior.ticketMedio)} />
            <Kpi indice={3} icone="estrela" rotulo="Avaliação" valor={dados.totais.notaMedia ? `${dados.totais.notaMedia.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} ★` : '—'} />
          </View>

          <View style={styles.cartao}>
            <Text style={styles.cartaoTitulo}>Faturamento por dia</Text>
            <GraficoBarras
              descricao="Faturamento por dia"
              formatar={formatarPreco}
              dados={dados.serie.map((ponto) => ({ rotulo: rotuloDia(ponto.data), valor: ponto.faturamento }))}
            />
          </View>

          {dados.topServicos.length > 0 && (
            <View style={styles.cartao}>
              <Text style={styles.cartaoTitulo}>Serviços mais procurados</Text>
              {dados.topServicos.slice(0, 5).map((servico) => {
                const maior = Math.max(1, ...dados.topServicos.map((s) => s.quantidade))
                return (
                  <View key={servico.id} style={styles.ranking}>
                    <View style={styles.rankingTopo}>
                      <Text style={styles.rankingNome} numberOfLines={1}>{servico.nome}</Text>
                      <Text style={styles.rankingValor}>{servico.quantidade}</Text>
                    </View>
                    <View style={styles.barra}><View style={[styles.barraCheia, { width: `${(servico.quantidade / maior) * 100}%` }]} /></View>
                  </View>
                )
              })}
            </View>
          )}

          {dados.profissionais.length > 0 && (
            <View style={styles.cartao}>
              <Text style={styles.cartaoTitulo}>Ranking da equipe</Text>
              {dados.profissionais.slice(0, 5).map((profissional, indice) => (
                <View key={profissional.id} style={styles.pessoa}>
                  <Text style={styles.posicao}>{indice + 1}</Text>
                  <View style={styles.avatar}><Text style={styles.avatarTexto}>{profissional.nome.charAt(0)}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rankingNome} numberOfLines={1}>{profissional.nome}</Text>
                    <Text style={styles.pessoaDetalhe}>
                      {profissional.atendimentos} atendimentos{profissional.notaMedia !== null ? ` · ★ ${profissional.notaMedia.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.rankingValor}>{formatarPreco(profissional.faturamento)}</Text>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  secao: { gap: espacos.md },
  titulo: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.subtitulo, color: cores.texto },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
    borderRadius: raios.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.borda,
    gap: 1,
  },
  kpi: { flexBasis: '48%', flexGrow: 1, gap: 2, padding: espacos.md, backgroundColor: cores.superficie },
  kpiRotulo: { fontFamily: fontes.media, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  kpiValor: { fontFamily: fontes.seminegrito, fontSize: 22, letterSpacing: -0.4, color: cores.texto, fontVariant: ['tabular-nums'] },
  delta: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.minimo, color: cores.textoSuave },
  deltaPositivo: { color: cores.sucesso },
  deltaNegativo: { color: cores.perigo },
  cartao: { gap: espacos.sm, padding: espacos.md, borderRadius: raios.cartao, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda },
  cartaoTitulo: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio + 1, color: cores.texto },
  ranking: { gap: 6 },
  rankingTopo: { flexDirection: 'row', justifyContent: 'space-between', gap: espacos.sm },
  rankingNome: { flex: 1, fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.texto },
  rankingValor: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.texto, fontVariant: ['tabular-nums'] },
  barra: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: cores.neutro },
  barraCheia: { height: '100%', borderRadius: 3, backgroundColor: cores.grafico2 },
  pessoa: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm, paddingVertical: 6 },
  posicao: { width: 16, fontFamily: fontes.media, color: cores.textoSuave, textAlign: 'center' },
  avatar: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.neutro },
  avatarTexto: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.minimo, color: cores.textoSuave },
  pessoaDetalhe: { fontFamily: fontes.regular, fontSize: tamanhosFonte.minimo, color: cores.textoSuave },
}))
