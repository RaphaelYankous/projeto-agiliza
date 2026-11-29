import { useState } from 'react'
import type { StyleProp, ImageStyle } from 'react-native'
import { Image } from 'expo-image'
import { Icone } from '@/components/Icone/Icone'
import { cores } from '@/styles/tema'

type ImagemComReservaProps = {
  uri: string | null
  rotulo: string
  tamanhoIcone: number
  style?: StyleProp<ImageStyle>
}

export function ImagemComReserva({ uri, rotulo, tamanhoIcone, style }: ImagemComReservaProps) {
  const [uriComFalha, setUriComFalha] = useState<string | null>(null)

  if (!uri || uriComFalha === uri) {
    return <Icone nome="loja" tamanho={tamanhoIcone} cor={cores.coral} />
  }

  return (
    <Image
      source={{ uri }}
      contentFit="cover"
      accessible
      accessibilityRole="image"
      accessibilityLabel={rotulo}
      onError={() => setUriComFalha(uri)}
      style={style}
    />
  )
}
