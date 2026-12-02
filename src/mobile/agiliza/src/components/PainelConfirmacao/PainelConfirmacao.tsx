import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { PainelInferior } from '@/components/PainelInferior/PainelInferior'
import { TabelaDetalhes, type Detalhe } from '@/components/TabelaDetalhes/TabelaDetalhes'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

export type DetalheConfirmacao = Detalhe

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
  const styles = useEstilos()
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
        <TabelaDetalhes detalhes={detalhes} />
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

const useEstilos = criarEstilos((cores) => ({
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
  botoes: {
    gap: espacos.sm,
  },
  botoesEmLinha: {
    flexDirection: 'row',
  },
  meioBotao: {
    flex: 1,
  },
}))
