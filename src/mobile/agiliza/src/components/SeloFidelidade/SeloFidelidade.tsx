import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type SeloFidelidadeProps = {
  tamanho?: number
  style?: StyleProp<ViewStyle>
}

export function SeloFidelidade({ tamanho = 30, style }: SeloFidelidadeProps) {
  const styles = useEstilos()
  const cores = useCores()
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

const useEstilos = criarEstilos((cores) => ({
  selo: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: cores.superficie,
    backgroundColor: cores.ouro,
  },
}))
