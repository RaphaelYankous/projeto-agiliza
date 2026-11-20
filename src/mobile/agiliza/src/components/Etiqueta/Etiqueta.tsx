import { StyleSheet, Text } from 'react-native'
import { cores, espacos, fontes, tamanhosFonte } from '@/styles/tema'

type EtiquetaProps = {
  children: string
  rotulo?: string
}

export function Etiqueta({ children, rotulo }: EtiquetaProps) {
  return (
    <Text style={styles.etiqueta} accessibilityLabel={rotulo}>
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  etiqueta: {
    overflow: 'hidden',
    paddingVertical: espacos.xs,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: cores.coralClaro,
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.pequeno,
    color: cores.texto,
  },
})
