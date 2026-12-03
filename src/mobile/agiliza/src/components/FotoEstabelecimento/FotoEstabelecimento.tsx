import { View } from 'react-native'
import { CapaIniciais, useTomDaCapa } from '@/components/CapaIniciais/CapaIniciais'
import { ImagemComReserva } from '@/components/ImagemComReserva/ImagemComReserva'
import { urlFotoEstabelecimento } from '@/services/estabelecimentoService'
import { raios } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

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
  const styles = useEstilos()
  const tom = useTomDaCapa(nome)
  return (
    <View
      style={[styles.moldura, { width: tamanho, height: tamanho, backgroundColor: tom.fundo }]}
      accessibilityElementsHidden={decorativa}
      importantForAccessibility={decorativa ? 'no-hide-descendants' : 'auto'}
      testID="foto-estabelecimento"
    >
      <ImagemComReserva
        uri={urlFotoEstabelecimento(id, fotoAtualizadaEm)}
        rotulo={rotulo}
        tamanhoIcone={Math.round(tamanho * 0.45)}
        style={styles.imagem}
        reserva={<CapaIniciais nome={nome} tamanho={Math.max(13, Math.round(tamanho * 0.34))} />}
      />
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  moldura: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: raios.padrao,
    backgroundColor: cores.neutro,
  },
  imagem: {
    width: '100%',
    height: '100%',
  },
}))
