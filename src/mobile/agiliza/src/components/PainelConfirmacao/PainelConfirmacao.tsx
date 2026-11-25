import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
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
  descricao: ReactNode
  detalhes: DetalheConfirmacao[]
  aviso?: ReactNode
  erro?: string
  rotuloConfirmar: string
  rotuloCancelar?: string
  varianteConfirmar?: 'primario' | 'perigo'
  carregando?: boolean
  textoCarregando?: string
  botoesEmLinha?: boolean
  aoConfirmar: () => void
  aoFechar: () => void
}

export function PainelConfirmacao({
  visivel,
  titulo,
  descricao,
  detalhes,
  aviso,
  erro,
  rotuloConfirmar,
  rotuloCancelar = 'Cancelar',
  varianteConfirmar = 'primario',
  carregando = false,
  textoCarregando,
  botoesEmLinha = false,
  aoConfirmar,
  aoFechar,
}: PainelConfirmacaoProps) {
  const botaoConfirmar = (
    <Botao
      variante={varianteConfirmar}
      larguraTotal
      carregando={carregando}
      textoCarregando={textoCarregando}
      onPress={aoConfirmar}
    >
      {rotuloConfirmar}
    </Botao>
  )
  const botaoCancelar = (
    <Botao variante="secundario" larguraTotal desabilitado={carregando} onPress={aoFechar}>
      {rotuloCancelar}
    </Botao>
  )

  return (
    <PainelInferior visivel={visivel} aoFechar={aoFechar} bloqueado={carregando}>
      <View style={styles.conteudo}>
        <View style={styles.textos}>
          <Text accessibilityRole="header" style={styles.titulo}>
            {titulo}
          </Text>
          <Text style={styles.descricao}>{descricao}</Text>
        </View>
        {detalhes.length > 0 && (
          <View style={styles.detalhes}>
            {detalhes.map((detalhe, indice) => (
              <View key={detalhe.rotulo} style={[styles.linha, indice > 0 && styles.linhaSeparada]}>
                <Text style={styles.rotulo}>{detalhe.rotulo}</Text>
                <Text style={styles.valor}>{detalhe.valor}</Text>
              </View>
            ))}
          </View>
        )}
        {aviso && <Alerta variante="atencao">{aviso}</Alerta>}
        {erro && <Alerta variante="erro">{erro}</Alerta>}
        <View style={[styles.botoes, botoesEmLinha && styles.botoesEmLinha]}>
          {botoesEmLinha ? (
            <>
              <View style={styles.meioBotao}>{botaoCancelar}</View>
              <View style={styles.meioBotao}>{botaoConfirmar}</View>
            </>
          ) : (
            <>
              {botaoConfirmar}
              {botaoCancelar}
            </>
          )}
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
  botoesEmLinha: {
    flexDirection: 'row',
  },
  meioBotao: {
    flex: 1,
  },
})
