import { Switch, Text, View } from 'react-native'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type CampoInterruptorProps = {
  rotulo: string
  valor: boolean
  aoAlterar: (valor: boolean) => void
  desabilitado?: boolean
}

export function CampoInterruptor({ rotulo, valor, aoAlterar, desabilitado = false }: CampoInterruptorProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <View style={styles.linha}>
      <Text accessible={false} importantForAccessibility="no" style={styles.rotulo}>{rotulo}</Text>
      <Switch
        accessibilityLabel={rotulo}
        accessibilityState={{ disabled: desabilitado, checked: valor }}
        disabled={desabilitado}
        value={valor}
        onValueChange={aoAlterar}
        trackColor={{ false: cores.borda, true: cores.informacaoFundo }}
        thumbColor={valor ? cores.marca : cores.superficie}
        ios_backgroundColor={cores.borda}
      />
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacos.md,
    minHeight: 48,
  },
  rotulo: {
    flex: 1,
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
}))
