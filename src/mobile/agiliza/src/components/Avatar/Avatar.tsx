import { Image } from 'expo-image'
import { StyleSheet, Text, View } from 'react-native'
import { cores, fontes } from '@/styles/tema'
import { Icone } from '../Icone/Icone'

type AvatarProps = {
  foto?: string | null
  nome?: string
  sobrenome?: string
  tamanho?: number
  rotuloFoto?: string
}

export function iniciaisDe(nome = '', sobrenome = ''): string {
  return `${nome.trim().charAt(0)}${sobrenome.trim().charAt(0)}`.toUpperCase()
}

export function Avatar({ foto, nome, sobrenome, tamanho = 96, rotuloFoto = 'Sua foto de perfil' }: AvatarProps) {
  const circulo = { width: tamanho, height: tamanho, borderRadius: tamanho / 2 }
  const iniciais = iniciaisDe(nome, sobrenome)

  if (foto) {
    return (
      <Image
        source={{ uri: foto }}
        accessible
        accessibilityRole="image"
        accessibilityLabel={rotuloFoto}
        contentFit="cover"
        style={circulo}
      />
    )
  }

  return (
    <View style={[circulo, styles.semFoto]} testID="avatar-sem-foto">
      {iniciais ? (
        <Text style={[styles.iniciais, { fontSize: tamanho * 0.36 }]}>{iniciais}</Text>
      ) : (
        <Icone nome="pessoa" tamanho={tamanho * 0.4} cor={cores.textoSuave} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  semFoto: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.neutro,
  },
  iniciais: {
    fontFamily: fontes.negrito,
    color: cores.navy,
  },
})
