import { useState } from 'react'
import { Text, View, type LayoutChangeEvent } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { useCores } from '@/contexts/TemaContext'
import { criarEstilos } from '@/styles/criarEstilos'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'

type Ponto = { rotulo: string; valor: number }

type Props = {
  dados: Ponto[]
  altura?: number
  formatar?: (valor: number) => string
  /** Rótulo acessível do gráfico inteiro. */
  descricao: string
}

/** Gráfico de barras leve (react-native-svg), com destaque no maior valor. */
export function GraficoBarras({ dados, altura = 140, formatar = String, descricao }: Props) {
  const styles = useEstilos()
  const cores = useCores()
  const [largura, setLargura] = useState(0)
  const maximo = Math.max(1, ...dados.map((ponto) => ponto.valor))
  const indiceMaior = dados.reduce((melhor, ponto, indice) => (ponto.valor > dados[melhor].valor ? indice : melhor), 0)
  const passo = dados.length ? largura / dados.length : 0
  const larguraBarra = Math.max(2, passo * 0.62)
  const marcas = dados.length > 10 ? [0, Math.floor(dados.length / 2), dados.length - 1] : dados.map((_, indice) => indice)

  return (
    <View
      accessible
      accessibilityLabel={`${descricao}. Maior valor: ${dados[indiceMaior] ? `${formatar(dados[indiceMaior].valor)} em ${dados[indiceMaior].rotulo}` : 'sem dados'}`}
      onLayout={(evento: LayoutChangeEvent) => setLargura(evento.nativeEvent.layout.width)}
    >
      {dados[indiceMaior] && (
        <Text style={styles.destaque}>
          Pico: <Text style={styles.destaqueValor}>{formatar(dados[indiceMaior].valor)}</Text> em {dados[indiceMaior].rotulo}
        </Text>
      )}
      {largura > 0 && (
        <Svg width={largura} height={altura}>
          <Defs>
            <LinearGradient id="barra" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={cores.coral} stopOpacity="1" />
              <Stop offset="1" stopColor={cores.coral} stopOpacity="0.45" />
            </LinearGradient>
          </Defs>
          {dados.map((ponto, indice) => {
            const alturaBarra = Math.max(2, (ponto.valor / maximo) * (altura - 6))
            return (
              <Rect
                key={ponto.rotulo + indice}
                x={indice * passo + (passo - larguraBarra) / 2}
                y={altura - alturaBarra}
                width={larguraBarra}
                height={alturaBarra}
                rx={Math.min(4, larguraBarra / 2)}
                fill={indice === indiceMaior ? cores.coral : 'url(#barra)'}
                opacity={indice === indiceMaior ? 1 : 0.75}
              />
            )
          })}
        </Svg>
      )}
      <View style={styles.eixo}>
        {marcas.map((indice) => (
          <Text key={indice} style={styles.marca}>{dados[indice]?.rotulo}</Text>
        ))}
      </View>
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  destaque: { marginBottom: espacos.sm, fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  destaqueValor: { fontFamily: fontes.negrito, color: cores.texto },
  eixo: { flexDirection: 'row', justifyContent: 'space-between', marginTop: espacos.xs },
  marca: { fontFamily: fontes.regular, fontSize: 11, color: cores.textoSuave },
}))
