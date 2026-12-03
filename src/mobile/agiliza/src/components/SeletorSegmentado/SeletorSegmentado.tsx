import { Pressable, Text, View } from 'react-native'
import { espacos, fontes, raios } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

type Opcao<T extends string> = {
  valor: T
  rotulo: string
  rotuloAcessivel?: string
}

type SeletorSegmentadoProps<T extends string> = {
  rotulo: string
  opcoes: Opcao<T>[]
  valor: T
  aoAlterar: (valor: T) => void
  formato?: 'pilula' | 'quadrado'
}

export function SeletorSegmentado<T extends string>({
  rotulo,
  opcoes,
  valor,
  aoAlterar,
  formato = 'pilula',
}: SeletorSegmentadoProps<T>) {
  const styles = useEstilos()
  return (
    <View style={styles.grupo} accessibilityRole="radiogroup" accessibilityLabel={rotulo}>
      {opcoes.map((opcao) => {
        const selecionada = opcao.valor === valor
        return (
          <Pressable
            key={opcao.valor}
            accessibilityRole="radio"
            accessibilityLabel={opcao.rotuloAcessivel}
            accessibilityState={{ checked: selecionada }}
            onPress={() => aoAlterar(opcao.valor)}
            style={({ pressed }) => [
              styles.opcao,
              formato === 'quadrado' && styles.quadrado,
              selecionada && styles.selecionada,
              pressed && !selecionada && styles.pressionada,
            ]}
          >
            <Text style={[styles.texto, selecionada && styles.textoSelecionado]}>{opcao.rotulo}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

// Trilho cinza com a opção ativa em superfície: o mesmo controle segmentado do web.
const useEstilos = criarEstilos((cores) => ({
  grupo: {
    flexDirection: 'row',
    gap: 2,
    padding: 3,
    borderRadius: raios.padrao,
    backgroundColor: cores.neutro,
  },
  opcao: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 38,
    paddingVertical: 8,
    paddingHorizontal: espacos.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: raios.pequeno,
  },
  quadrado: {
    paddingHorizontal: espacos.xs,
  },
  selecionada: {
    backgroundColor: cores.superficie,
    borderColor: cores.borda,
    boxShadow: '0 1px 2px rgba(14, 28, 34, 0.08)',
  },
  pressionada: {
    opacity: 0.8,
  },
  texto: {
    fontFamily: fontes.media,
    fontSize: 14,
    color: cores.textoSuave,
    textAlign: 'center',
  },
  textoSelecionado: {
    fontFamily: fontes.seminegrito,
    color: cores.texto,
  },
}))
