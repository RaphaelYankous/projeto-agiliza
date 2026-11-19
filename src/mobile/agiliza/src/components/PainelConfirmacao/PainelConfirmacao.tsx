import { StyleSheet, Text, View } from 'react-native'
import { Botao } from '@/components/Botao/Botao'
import { PainelInferior } from '@/components/PainelInferior/PainelInferior'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'

export type DetalheConfirmacao = {
  rotulo: string
  valor: string
}

type PainelConfirmacaoProps = {
  visivel: boolean
  titulo: string
  descricao: string
  detalhes: DetalheConfirmacao[]
  rotuloConfirmar: string
  varianteConfirmar?: 'primario' | 'perigo'
  carregando?: boolean
  textoCarregando?: string
  aoConfirmar: () => void
  aoFechar: () => void
}

export function PainelConfirmacao({
  visivel,
  titulo,
  descricao,
  detalhes,
  rotuloConfirmar,
  varianteConfirmar = 'primario',
  carregando = false,
  textoCarregando,
  aoConfirmar,
  aoFechar,
}: PainelConfirmacaoProps) {
  return (
    <PainelInferior visivel={visivel} aoFechar={aoFechar} bloqueado={carregando}>
      <View style={styles.conteudo}>
        <View style={styles.textos}>
          <Text accessibilityRole="header" style={styles.titulo}>
            {titulo}
          </Text>
          <Text style={styles.descricao}>{descricao}</Text>
        </View>
        <View style={styles.detalhes}>
          {detalhes.map((detalhe, indice) => (
            <View key={detalhe.rotulo} style={[styles.linha, indice > 0 && styles.linhaSeparada]}>
              <Text style={styles.rotulo}>{detalhe.rotulo}</Text>
              <Text style={styles.valor}>{detalhe.valor}</Text>
            </View>
          ))}
        </View>
        <View style={styles.botoes}>
          <Botao
            variante={varianteConfirmar}
            larguraTotal
            carregando={carregando}
            textoCarregando={textoCarregando}
            onPress={aoConfirmar}
          >
            {rotuloConfirmar}
          </Botao>
          <Botao variante="secundario" larguraTotal desabilitado={carregando} onPress={aoFechar}>
            Cancelar
          </Botao>
        </View>
      </View>
    </PainelInferior>
  )
}

const styles = StyleSheet.create({
  conteudo: {
    gap: espacos.md,
  },
  textos: {
    gap: espacos.xs,
  },
  titulo: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.texto,
  },
  descricao: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
  },
  detalhes: {
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.cartao,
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
  botoes: {
    gap: espacos.sm,
  },
})
