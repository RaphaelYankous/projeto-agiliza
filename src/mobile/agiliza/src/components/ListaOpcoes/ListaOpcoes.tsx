import { Pressable, StyleSheet, Text, View } from 'react-native'
import { cores } from '@/styles/tema'
import { estilosLista } from './estilosLista'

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
    <View style={estilosLista.campo}>
      <Text style={estilosLista.rotulo}>{rotulo}</Text>

      <View
        style={[estilosLista.caixa, erro && estilosLista.caixaComErro]}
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
              style={({ pressed }) => [
                estilosLista.opcao,
                indice > 0 && estilosLista.divisoria,
                pressed && estilosLista.pressionada,
              ]}
            >
              <View style={[styles.circulo, selecionada && styles.circuloSelecionado]}>
                {selecionada && <View style={styles.marcador} />}
              </View>
              <Text style={estilosLista.texto}>{opcao.rotulo}</Text>
              {opcao.detalhe && <Text style={estilosLista.detalhe}>{opcao.detalhe}</Text>}
            </Pressable>
          )
        })}
      </View>

      {erro && <Text style={estilosLista.erro}>{erro}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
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
})
