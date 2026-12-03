import { useEffect } from 'react'
import { View, type DimensionValue, type ViewStyle } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, Easing } from 'react-native-reanimated'
import { useCores } from '@/contexts/TemaContext'
import { criarEstilos } from '@/styles/criarEstilos'
import { espacos, raios } from '@/styles/tema'

type BlocoProps = { largura?: DimensionValue; altura?: number; redondo?: boolean; estilo?: ViewStyle }

/** Bloco que pulsa suavemente no lugar do conteúdo enquanto ele carrega. */
export function Bloco({ largura = '100%', altura = 14, redondo = false, estilo }: BlocoProps) {
  const cores = useCores()
  const opacidade = useSharedValue(1)
  useEffect(() => {
    opacidade.set(withRepeat(withTiming(0.45, { duration: 800, easing: Easing.inOut(Easing.ease) }), -1, true))
  }, [opacidade])
  const animado = useAnimatedStyle(() => ({ opacity: opacidade.value }))
  return (
    <Animated.View
      style={[
        { width: largura, height: altura, borderRadius: redondo ? raios.pilula : raios.pequeno, backgroundColor: cores.esqueleto },
        animado,
        estilo,
      ]}
    />
  )
}

type Variante = 'lista' | 'cartoes' | 'indicadores' | 'detalhe'

type EsqueletoProps = { variante?: Variante; quantidade?: number; rotulo?: string }

/** Esqueleto de carregamento no formato da tela. Anuncia `rotulo` para leitores de tela. */
export function Esqueleto({ variante = 'lista', quantidade = 3, rotulo = 'Carregando' }: EsqueletoProps) {
  const styles = useEstilos()
  const itens = Array.from({ length: quantidade }, (_, indice) => indice)
  return (
    <View style={styles.container} accessibilityRole="progressbar" accessibilityLabel={rotulo} testID="esqueleto">
      {variante === 'detalhe' && (
        <>
          <Bloco altura={180} estilo={styles.raio} />
          <Bloco largura="60%" altura={22} />
          <Bloco largura="85%" />
        </>
      )}
      {variante === 'indicadores' && (
        <View style={styles.grade}>
          {itens.map((i) => (
            <View key={i} style={styles.indicador}>
              <Bloco largura={32} altura={32} />
              <Bloco largura="60%" altura={22} />
              <Bloco largura="80%" altura={12} />
            </View>
          ))}
        </View>
      )}
      {(variante === 'lista' || variante === 'detalhe') &&
        itens.map((i) => (
          <View key={i} style={styles.item}>
            <Bloco largura={44} altura={44} redondo />
            <View style={styles.coluna}>
              <Bloco largura="55%" />
              <Bloco largura="80%" altura={12} />
            </View>
          </View>
        ))}
      {variante === 'cartoes' &&
        itens.map((i) => (
          <View key={i} style={styles.cartao}>
            <Bloco altura={110} />
            <Bloco largura="60%" altura={16} />
            <Bloco largura="40%" altura={12} />
          </View>
        ))}
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  container: { gap: espacos.md, padding: espacos.md },
  raio: { borderRadius: raios.cartao },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espacos.md },
  indicador: {
    flexBasis: '46%',
    flexGrow: 1,
    gap: espacos.sm,
    padding: espacos.md,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
  },
  coluna: { flex: 1, gap: espacos.sm },
  cartao: { gap: espacos.sm, padding: espacos.sm, borderRadius: raios.cartao, backgroundColor: cores.superficie },
}))
