import { Image } from 'expo-image'
import { Pressable, Text, View } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { useEstilosLista } from './estilosLista'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type Opcao = {
  valor: string
  rotulo: string
  detalhe?: string
  imagem?: string | null
  desabilitada?: boolean
  aviso?: string
}

type ListaOpcoesProps = {
  rotulo: string
  opcoes: Opcao[]
  valor?: string
  aoAlterar: (valor: string) => void
  erro?: string
}

export function ListaOpcoes({ rotulo, opcoes, valor, aoAlterar, erro }: ListaOpcoesProps) {
  const styles = useEstilos()
  const estilosLista = useEstilosLista()
  const cores = useCores()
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
              accessibilityState={{ checked: selecionada, disabled: !!opcao.desabilitada }}
              disabled={opcao.desabilitada}
              onPress={() => aoAlterar(opcao.valor)}
              style={({ pressed }) => [
                estilosLista.opcao,
                indice > 0 && estilosLista.divisoria,
                pressed && estilosLista.pressionada,
                opcao.desabilitada && estilosLista.desabilitada,
              ]}
            >
              <View style={[styles.circulo, selecionada && styles.circuloSelecionado]}>
                {selecionada && <View style={styles.marcador} />}
              </View>
              {opcao.imagem !== undefined &&
                (opcao.imagem ? (
                  <Image
                    source={{ uri: opcao.imagem }}
                    style={estilosLista.imagem}
                    accessible={false}
                    testID={`foto-opcao-${opcao.valor}`}
                  />
                ) : (
                  <View style={[estilosLista.imagem, estilosLista.semImagem]} testID={`opcao-sem-foto-${opcao.valor}`}>
                    <Icone nome="pessoa" cor={cores.textoSuave} tamanho={18} />
                  </View>
                ))}
              {opcao.aviso ? (
                <View style={estilosLista.textos}>
                  <Text style={estilosLista.textoNaColuna}>{opcao.rotulo}</Text>
                  <Text style={estilosLista.aviso}>{opcao.aviso}</Text>
                </View>
              ) : (
                <Text style={estilosLista.texto}>{opcao.rotulo}</Text>
              )}
              {opcao.detalhe && <Text style={estilosLista.detalhe}>{opcao.detalhe}</Text>}
            </Pressable>
          )
        })}
      </View>

      {erro && <Text style={estilosLista.erro}>{erro}</Text>}
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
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
}))
