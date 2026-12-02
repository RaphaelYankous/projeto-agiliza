import { Image } from 'expo-image'
import { Text, View } from 'react-native'
import { fontes } from '@/styles/tema'
import { Icone } from '../Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type AvatarProps = {
  foto?: string | null
  iniciais?: string
  tamanho?: number
  rotuloFoto?: string
}

export function iniciaisDe(nome = '', sobrenome = ''): string {
  return `${nome.trim().charAt(0)}${sobrenome.trim().charAt(0)}`.toUpperCase()
}

export function Avatar({ foto, iniciais, tamanho = 96, rotuloFoto = 'Sua foto de perfil' }: AvatarProps) {
  const styles = useEstilos()
  const cores = useCores()
  const circulo = { width: tamanho, height: tamanho, borderRadius: tamanho / 2 }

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
        <Text style={[styles.iniciais, { fontSize: tamanho * 0.36 }]}>{iniciais.toUpperCase()}</Text>
      ) : (
        <Icone nome="pessoa" tamanho={tamanho * 0.4} cor={cores.textoSuave} />
      )}
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  semFoto: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.neutro,
  },
  iniciais: {
    fontFamily: fontes.negrito,
    color: cores.texto,
  },
}))
