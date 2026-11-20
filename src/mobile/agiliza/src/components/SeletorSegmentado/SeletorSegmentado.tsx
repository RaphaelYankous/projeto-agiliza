import { Pressable, StyleSheet, Text, View } from 'react-native'
import { cores, espacos, fontes } from '@/styles/tema'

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

const styles = StyleSheet.create({
  grupo: {
    flexDirection: 'row',
    gap: espacos.xs,
  },
  opcao: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 10,
    paddingHorizontal: espacos.md,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 999,
    backgroundColor: cores.superficie,
  },
  quadrado: {
    paddingHorizontal: espacos.xs,
    borderRadius: 10,
  },
  selecionada: {
    backgroundColor: cores.navy,
    borderColor: cores.navy,
  },
  pressionada: {
    backgroundColor: cores.fundo,
  },
  texto: {
    fontFamily: fontes.seminegrito,
    fontSize: 15,
    color: cores.navy,
    textAlign: 'center',
  },
  textoSelecionado: {
    color: cores.branco,
  },
})
