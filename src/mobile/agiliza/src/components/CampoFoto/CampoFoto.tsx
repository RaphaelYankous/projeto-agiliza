import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { cores, fontes, tamanhosFonte } from '@/styles/tema'

type CampoFotoProps = {
  rotulo: string
}

export function CampoFoto({ rotulo }: CampoFotoProps) {
  return (
    <View style={styles.campo}>
      <View style={styles.semFoto} testID="campo-foto-vazio">
        <Icone nome="pessoa" tamanho={36} cor={cores.textoSuave} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={rotulo}
        hitSlop={4}
        style={({ pressed }) => [styles.botao, pressed && styles.pressionado]}
      >
        <Icone nome="lapis" tamanho={18} cor={cores.navy} />
      </Pressable>
      <Text style={styles.legenda}>Foto (opcional)</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  campo: {
    alignItems: 'center',
    gap: 10,
  },
  semFoto: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: cores.neutro,
  },
  botao: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 38,
    height: 38,
    borderWidth: 1,
    borderColor: cores.navy,
    borderRadius: 19,
    backgroundColor: cores.superficie,
  },
  pressionado: {
    backgroundColor: cores.fundo,
  },
  legenda: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
})
