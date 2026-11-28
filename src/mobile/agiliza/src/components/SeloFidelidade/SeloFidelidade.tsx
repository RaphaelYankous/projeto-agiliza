import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { cores } from '@/styles/tema'

type SeloFidelidadeProps = {
  tamanho?: number
  style?: StyleProp<ViewStyle>
}

export function SeloFidelidade({ tamanho = 30, style }: SeloFidelidadeProps) {
  return (
    <View
      style={[styles.selo, { width: tamanho, height: tamanho, borderRadius: tamanho / 2 }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="selo-fidelidade"
    >
      <Icone nome="presente" tamanho={Math.round(tamanho * 0.6)} cor={cores.branco} />
    </View>
  )
}

const styles = StyleSheet.create({
  selo: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: cores.superficie,
    backgroundColor: cores.ouro,
  },
})
