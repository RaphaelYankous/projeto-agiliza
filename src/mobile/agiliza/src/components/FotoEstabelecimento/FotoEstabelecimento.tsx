import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import { Icone } from '@/components/Icone/Icone'
import { urlFotoEstabelecimento } from '@/services/estabelecimentoService'
import { cores, raios } from '@/styles/tema'

type FotoEstabelecimentoProps = {
  id: string
  nome: string
  fotoAtualizadaEm?: string | null
  tamanho?: number
  rotulo?: string
  decorativa?: boolean
}

export function FotoEstabelecimento({
  id,
  nome,
  fotoAtualizadaEm,
  tamanho = 64,
  rotulo = `Foto de ${nome}`,
  decorativa = false,
}: FotoEstabelecimentoProps) {
  const url = urlFotoEstabelecimento(id, fotoAtualizadaEm)
  const [urlComFalha, setUrlComFalha] = useState<string | null>(null)
  const semFoto = !url || urlComFalha === url

  return (
    <View
      style={[styles.moldura, { width: tamanho, height: tamanho }]}
      accessibilityElementsHidden={decorativa}
      importantForAccessibility={decorativa ? 'no-hide-descendants' : 'auto'}
      testID="foto-estabelecimento"
    >
      {semFoto ? (
        <Icone nome="loja" tamanho={Math.round(tamanho * 0.45)} cor={cores.coral} />
      ) : (
        <Image
          source={{ uri: url }}
          contentFit="cover"
          accessible
          accessibilityRole="image"
          accessibilityLabel={rotulo}
          onError={() => setUrlComFalha(url)}
          style={styles.imagem}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  moldura: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: raios.padrao,
    backgroundColor: cores.coralClaro,
  },
  imagem: {
    width: '100%',
    height: '100%',
  },
})
