import { StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes, raios, sombras, tamanhosFonte } from '@/styles/tema'
import { Icone, type NomeIcone } from '../Icone/Icone'

type CartaoIndicadorProps = {
  icone: NomeIcone
  valor: string | number
  rotulo: string
}

export function CartaoIndicador({ icone, valor, rotulo }: CartaoIndicadorProps) {
  return (
    <View accessible accessibilityLabel={`${rotulo}: ${valor}`} style={styles.cartao}>
      <View style={styles.circulo}>
        <Icone nome={icone} cor={cores.navy} tamanho={18} />
      </View>
      <Text style={styles.valor} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {valor}
      </Text>
      <Text style={styles.rotulo}>{rotulo}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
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
})
