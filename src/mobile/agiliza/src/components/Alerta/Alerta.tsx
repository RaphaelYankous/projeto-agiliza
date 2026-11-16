import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'

type AlertaProps = {
  variante: 'erro' | 'sucesso'
  children: ReactNode
}

export function Alerta({ variante, children }: AlertaProps) {
  return (
    <View
      accessible
      style={[styles.alerta, styles[variante]]}
      accessibilityRole={variante === 'erro' ? 'alert' : 'summary'}
      accessibilityLiveRegion="polite"
    >
      <Text style={[styles.texto, variante === 'erro' ? styles.textoErro : styles.textoSucesso]}>
        {children}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  alerta: {
    paddingVertical: 12,
    paddingHorizontal: espacos.md,
    borderRadius: raios.padrao,
    borderWidth: 1,
  },
  erro: {
    backgroundColor: cores.perigoFundo,
    borderColor: cores.perigo,
  },
  sucesso: {
    backgroundColor: cores.sucessoFundo,
    borderColor: cores.sucesso,
  },
  texto: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    lineHeight: 20,
  },
  textoErro: {
    color: cores.perigo,
  },
  textoSucesso: {
    color: cores.sucesso,
  },
})
