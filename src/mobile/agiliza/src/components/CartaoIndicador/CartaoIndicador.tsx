import { Text, View } from 'react-native'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { Icone, type NomeIcone } from '../Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type CartaoIndicadorProps = {
  icone: NomeIcone
  valor: string | number
  rotulo: string
}

export function CartaoIndicador({ icone, valor, rotulo }: CartaoIndicadorProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <View accessible accessibilityLabel={`${rotulo}: ${valor}`} style={styles.cartao}>
      <View style={styles.circulo}>
        <Icone nome={icone} cor={cores.texto} tamanho={18} />
      </View>
      <Text style={styles.valor} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {valor}
      </Text>
      <Text style={styles.rotulo}>{rotulo}</Text>
    </View>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  cartao: {
    flexGrow: 1,
    flexBasis: '45%',
    gap: espacos.xs,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  circulo: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: cores.neutro,
  },
  valor: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.texto,
  },
  rotulo: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
}))
