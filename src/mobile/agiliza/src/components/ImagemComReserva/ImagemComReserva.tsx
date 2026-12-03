import { useState, type ReactNode } from 'react'
import type { StyleProp, ImageStyle } from 'react-native'
import { Image, type ImageContentFit } from 'expo-image'
import { Icone } from '@/components/Icone/Icone'
import { useCores } from '@/contexts/TemaContext'

type ImagemComReservaProps = {
  uri: string | null
  rotulo: string
  tamanhoIcone: number
  style?: StyleProp<ImageStyle>
  contentFit?: ImageContentFit
  aoFalhar?: () => void
  /** O que mostrar sem foto; por padrão, o ícone de loja. */
  reserva?: ReactNode
}

export function ImagemComReserva({
  uri,
  rotulo,
  tamanhoIcone,
  style,
  contentFit = 'cover',
  aoFalhar,
  reserva,
}: ImagemComReservaProps) {
  const cores = useCores()
  const [uriComFalha, setUriComFalha] = useState<string | null>(null)

  if (!uri || uriComFalha === uri) {
    return reserva ?? <Icone nome="loja" tamanho={tamanhoIcone} cor={cores.textoSuave} />
  }

  return (
    <Image
      source={{ uri }}
      contentFit={contentFit}
      accessible
      accessibilityRole="image"
      accessibilityLabel={rotulo}
      onError={() => {
        setUriComFalha(uri)
        aoFalhar?.()
      }}
      style={style}
    />
  )
}
