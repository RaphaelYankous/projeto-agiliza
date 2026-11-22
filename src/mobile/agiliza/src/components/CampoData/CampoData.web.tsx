import { StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import type { CampoDataProps } from './CampoData'

export function CampoData({ rotulo, valor, aoAlterar }: CampoDataProps) {
  return (
    <View style={styles.campo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <input
        type="date"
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

const styles = StyleSheet.create({
  campo: {
    gap: 6,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
})
