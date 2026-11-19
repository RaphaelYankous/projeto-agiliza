import { Pressable, StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'

type Opcao = {
  valor: string
  rotulo: string
  detalhe?: string
}

type ListaOpcoesProps = {
  rotulo: string
  opcoes: Opcao[]
  valor?: string
  aoAlterar: (valor: string) => void
  erro?: string
}

export function ListaOpcoes({ rotulo, opcoes, valor, aoAlterar, erro }: ListaOpcoesProps) {
  return (
    <View style={styles.campo}>
      <Text style={styles.rotulo}>{rotulo}</Text>

      <View
        style={[styles.caixa, erro && styles.caixaComErro]}
        accessibilityRole="radiogroup"
        accessibilityLabel={rotulo}
      >
        {opcoes.map((opcao, indice) => {
          const selecionada = opcao.valor === valor
          return (
            <Pressable
              key={opcao.valor}
              accessibilityRole="radio"
              accessibilityState={{ checked: selecionada }}
              onPress={() => aoAlterar(opcao.valor)}
              style={({ pressed }) => [styles.opcao, indice > 0 && styles.divisoria, pressed && styles.pressionada]}
            >
              <View style={[styles.circulo, selecionada && styles.circuloSelecionado]}>
                {selecionada && <View style={styles.marcador} />}
              </View>
              <Text style={styles.texto}>{opcao.rotulo}</Text>
              {opcao.detalhe && <Text style={styles.detalhe}>{opcao.detalhe}</Text>}
            </Pressable>
          )
        })}
      </View>

      {erro && <Text style={styles.erro}>{erro}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  campo: {
    gap: 6,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
  caixa: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.padrao,
    overflow: 'hidden',
  },
  caixaComErro: {
    borderColor: cores.perigo,
  },
  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: espacos.md,
  },
  divisoria: {
    borderTopWidth: 1,
    borderTopColor: cores.neutro,
  },
  pressionada: {
    backgroundColor: cores.fundo,
  },
  circulo: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: cores.borda,
  },
  circuloSelecionado: {
    borderColor: cores.coral,
  },
  marcador: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: cores.coral,
  },
  texto: {
    flex: 1,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  detalhe: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  erro: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.perigo,
  },
})
