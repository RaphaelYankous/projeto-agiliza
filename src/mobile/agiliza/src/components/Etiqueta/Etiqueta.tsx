import { Text } from 'react-native'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

type Variante = 'destaque' | 'sucesso' | 'perigo' | 'neutro'

type EtiquetaProps = {
  children: string
  rotulo?: string
  variante?: Variante
}

export function Etiqueta({ children, rotulo, variante = 'destaque' }: EtiquetaProps) {
  const styles = useEstilos()
  return (
    <Text style={[styles.etiqueta, styles[variante]]} accessibilityLabel={rotulo}>
      {children}
    </Text>
  )
}

const useEstilos = criarEstilos((cores) => ({
  etiqueta: {
    overflow: 'hidden',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.minimo,
  },
  destaque: {
    backgroundColor: cores.neutro,
    color: cores.texto,
  },
  sucesso: {
    backgroundColor: cores.sucessoFundo,
    color: cores.sucesso,
  },
  perigo: {
    backgroundColor: cores.perigoFundo,
    color: cores.perigo,
  },
  neutro: {
    backgroundColor: cores.neutro,
    color: cores.textoSuave,
  },
}))
