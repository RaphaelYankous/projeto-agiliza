import { StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes, raios, sombras, tamanhosFonte } from '@/styles/tema'

export type Detalhe = {
  rotulo: string
  valor: string
  destaque?: boolean
}

type TabelaDetalhesProps = {
  detalhes: Detalhe[]
}

export function TabelaDetalhes({ detalhes }: TabelaDetalhesProps) {
  if (detalhes.length === 0) return null

  return (
    <View style={styles.tabela}>
      {detalhes.map((detalhe, indice) => (
        <View key={detalhe.rotulo} style={[styles.linha, indice > 0 && styles.linhaSeparada]}>
          <Text style={styles.rotulo}>{detalhe.rotulo}</Text>
          <Text style={[styles.valor, detalhe.destaque && styles.valorDestaque]}>{detalhe.valor}</Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  tabela: {
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
    ...sombras.leve,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacos.md,
    paddingVertical: 12,
    paddingHorizontal: espacos.md,
  },
  linhaSeparada: {
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  rotulo: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
  },
  valor: {
    flexShrink: 1,
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
    textAlign: 'right',
  },
  valorDestaque: {
    color: cores.ouroEscuro,
  },
})
