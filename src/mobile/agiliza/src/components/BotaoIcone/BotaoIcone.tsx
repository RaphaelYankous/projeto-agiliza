import { Pressable } from 'react-native'
import { raios } from '@/styles/tema'
import { Icone, type NomeIcone } from '../Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type BotaoIconeProps = {
  icone: NomeIcone
  rotulo: string
  onPress?: () => void
  variante?: 'padrao' | 'perigo'
  desabilitado?: boolean
}

export function BotaoIcone({ icone, rotulo, onPress, variante = 'padrao', desabilitado = false }: BotaoIconeProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.botao, desabilitado && styles.inativo, pressed && styles.pressionado]}
    >
      <Icone nome={icone} cor={variante === 'perigo' ? cores.perigo : cores.texto} />
    </Pressable>
  )
}

const useEstilos = criarEstilos((cores) => ({
  botao: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
    borderRadius: raios.padrao,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  inativo: {
    opacity: 0.5,
  },
  pressionado: {
    backgroundColor: cores.neutro,
  },
}))
