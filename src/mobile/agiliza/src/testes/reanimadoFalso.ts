// Mock enxuto do Reanimated para o Jest: as animações viram os valores finais na hora.
// O mock oficial carrega o runtime nativo (indisponível no Jest), então os imports de
// `react-native-reanimated/mock` apontam para cá (jest.config.js) e os de
// `react-native-reanimated`, para reanimadoEntrada.ts.
import { Image, ScrollView, Text, View } from 'react-native'

function animacao() {
  const a: Record<string, unknown> = {}
  for (const k of ['delay', 'duration', 'springify', 'damping', 'stiffness', 'easing', 'withInitialValues']) a[k] = () => a
  return a
}

const passa = <T>(v: T) => v

const Animated = {
  View,
  Text,
  ScrollView,
  Image,
  createAnimatedComponent: passa,
  call: () => {},
  // Chamadas pelo @gorhom/bottom-sheet ao carregar o módulo.
  addWhitelistedUIProps: () => {},
  addWhitelistedNativeProps: () => {},
}

export default Animated
export { View, Text, ScrollView, Image }
export const createAnimatedComponent = passa
export const useSharedValue = <T>(v: T) => ({ value: v, set() {}, get: () => v })
export const useAnimatedStyle = (f: () => object) => f()
export const withTiming = passa
export const withRepeat = passa
export const withSpring = passa
export const withSequence = (...v: unknown[]) => v[v.length - 1]
export const Easing = { inOut: () => passa, out: () => passa, ease: passa, linear: passa }
export const FadeIn = animacao()
export const FadeOut = animacao()
export const FadeInDown = animacao()
export const FadeInUp = animacao()
export const FadeOutUp = animacao()
export const FadeInRight = animacao()
export const LinearTransition = animacao()
