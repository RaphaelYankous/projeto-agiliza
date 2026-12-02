import { Pressable, Text, View } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { useEstilosLista } from '@/components/ListaOpcoes/estilosLista'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type Opcao = {
  valor: string
  rotulo: string
  detalhe?: string
}

type ListaSelecaoProps = {
  rotulo: string
  opcoes: Opcao[]
  valores: string[]
  aoAlterar: (valores: string[]) => void
  erro?: string
}

export function ListaSelecao({ rotulo, opcoes, valores, aoAlterar, erro }: ListaSelecaoProps) {
  const styles = useEstilos()
  const estilosLista = useEstilosLista()
  const cores = useCores()
  const alternar = (valor: string) =>
    aoAlterar(valores.includes(valor) ? valores.filter((atual) => atual !== valor) : [...valores, valor])

  return (
    <View style={estilosLista.campo}>
      <Text style={estilosLista.rotulo}>{rotulo}</Text>

      <View style={[estilosLista.caixa, erro && estilosLista.caixaComErro]} accessibilityLabel={rotulo}>
        {opcoes.map((opcao, indice) => {
          const marcada = valores.includes(opcao.valor)
          return (
            <Pressable
              key={opcao.valor}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: marcada }}
              onPress={() => alternar(opcao.valor)}
              style={({ pressed }) => [
                estilosLista.opcao,
                indice > 0 && estilosLista.divisoria,
                pressed && estilosLista.pressionada,
              ]}
            >
              <View style={[styles.caixaSelecao, marcada && styles.caixaMarcada]}>
                {marcada && <Icone nome="confirmar" tamanho={16} cor={cores.branco} />}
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

const useEstilos = criarEstilos((cores) => ({
  caixaSelecao: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: cores.borda,
  },
  caixaMarcada: {
    borderColor: cores.coral,
    backgroundColor: cores.coral,
  },
}))
