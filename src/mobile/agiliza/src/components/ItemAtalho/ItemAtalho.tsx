import { Pressable, StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { Icone, type NomeIcone } from '../Icone/Icone'

type ItemAtalhoProps = {
  icone: NomeIcone
  rotulo: string
  descricao?: string
  expandido?: boolean
  onPress?: () => void
}

export function ItemAtalho({ icone, rotulo, descricao, expandido, onPress }: ItemAtalhoProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityHint={descricao}
      accessibilityState={expandido === undefined ? undefined : { expanded: expandido }}
      onPress={onPress}
      style={({ pressed }) => [styles.item, pressed && styles.pressionado]}
    >
      <View style={styles.circulo}>
        <Icone nome={icone} cor={cores.navy} />
      </View>
      <View style={styles.textos}>
        <Text style={styles.rotulo}>{rotulo}</Text>
        {descricao && <Text style={styles.descricao}>{descricao}</Text>}
      </View>
      <Icone nome="seta-direita" cor={cores.textoSuave} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.cartao,
  },
  pressionado: {
    opacity: 0.85,
  },
  circulo: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: cores.neutro,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  textos: {
    flex: 1,
    gap: espacos.xs,
  },
  descricao: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
})
