import { StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { Icone, type NomeIcone } from '../Icone/Icone'

type EstadoVazioProps = {
  icone: NomeIcone
  titulo: string
}

export function EstadoVazio({ icone, titulo }: EstadoVazioProps) {
  return (
    <View style={styles.estado}>
      <View style={styles.circulo}>
        <Icone nome={icone} cor={cores.textoSuave} tamanho={28} />
      </View>
      <Text style={styles.titulo}>{titulo}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  estado: {
    alignItems: 'center',
    gap: espacos.md,
    paddingVertical: espacos.xl,
    paddingHorizontal: espacos.md,
  },
  circulo: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: cores.neutro,
  },
  titulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
    textAlign: 'center',
  },
})
