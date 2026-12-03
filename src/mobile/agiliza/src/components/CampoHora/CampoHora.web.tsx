import { Text, View } from 'react-native'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import type { CampoHoraProps } from './CampoHora'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

export function CampoHora({ rotulo, valor, aoAlterar }: CampoHoraProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <View style={styles.campo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <input
        type="time"
        aria-label={rotulo}
        value={valor}
        onChange={(evento) => {
          if (evento.target.value) aoAlterar(evento.target.value)
        }}
        style={{
          height: 48,
          boxSizing: 'border-box',
          paddingInline: espacos.md,
          fontFamily: fontes.regular,
          fontSize: tamanhosFonte.normal,
          color: cores.texto,
          backgroundColor: cores.superficie,
          border: `1px solid ${cores.borda}`,
          borderRadius: raios.padrao,
        }}
      />
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  campo: {
    flex: 1,
    gap: 6,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
}))
