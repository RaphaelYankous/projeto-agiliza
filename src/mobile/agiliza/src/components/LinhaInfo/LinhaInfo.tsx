import { StyleSheet, Text, View } from 'react-native'
import { Icone, type NomeIcone } from '@/components/Icone/Icone'
import { cores, espacos, fontes, tamanhosFonte } from '@/styles/tema'

type LinhaInfoProps = {
  icone: NomeIcone
  rotulo: string
  valor: string
}

export function LinhaInfo({ icone, rotulo, valor }: LinhaInfoProps) {
  return (
    <View accessible accessibilityLabel={`${rotulo}: ${valor}`} style={styles.linha}>
      <Icone nome={icone} cor={cores.textoSuave} tamanho={18} />
      <Text style={styles.texto}>{valor}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
  },
  texto: {
    flex: 1,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
})
