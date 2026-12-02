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
    paddingVertical: espacos.xs,
    paddingHorizontal: 12,
    borderRadius: 999,
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.pequeno,
  },
  destaque: {
    backgroundColor: cores.coralClaro,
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
