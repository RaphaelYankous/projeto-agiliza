import { Pressable, Text, View } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

const ESTRELAS = [1, 2, 3, 4, 5] as const

type SeletorEstrelasProps = {
  rotulo: string
  valor: number
  aoMudar?: (nota: number) => void
  somenteLeitura?: boolean
  desabilitado?: boolean
  erro?: string
  tamanho?: number
}

export function SeletorEstrelas({
  rotulo,
  valor,
  aoMudar,
  somenteLeitura = false,
  desabilitado = false,
  erro,
  tamanho = 36,
}: SeletorEstrelasProps) {
  const styles = useEstilos()
  const cores = useCores()
  if (somenteLeitura) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${rotulo}: ${valor} de 5 estrelas`}
        style={styles.estrelas}
      >
        {ESTRELAS.map((nota) => (
          <View key={nota} style={styles.estrelaLeitura}>
            <Icone
              nome="estrela"
              tamanho={tamanho}
              cor={nota <= valor ? cores.ouro : cores.borda}
              preenchido
            />
          </View>
        ))}
      </View>
    )
  }

  return (
    <View style={styles.campo}>
      <View accessibilityRole="radiogroup" accessibilityLabel={rotulo} style={styles.estrelas}>
        {ESTRELAS.map((nota) => (
          <Pressable
            key={nota}
            accessibilityRole="radio"
            accessibilityLabel={`${nota} ${nota === 1 ? 'estrela' : 'estrelas'}`}
            accessibilityState={{ checked: nota === valor, disabled: desabilitado }}
            disabled={desabilitado}
            onPress={() => aoMudar?.(nota)}
            style={({ pressed }) => [
              styles.estrela,
              desabilitado && styles.inativo,
              pressed && styles.pressionada,
            ]}
          >
            <Icone
              nome="estrela"
              tamanho={tamanho}
              cor={nota <= valor ? cores.ouro : cores.borda}
              preenchido
            />
          </Pressable>
        ))}
      </View>
      {erro && (
        <Text accessibilityRole="alert" style={styles.erro}>
          {erro}
        </Text>
      )}
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  campo: {
    alignItems: 'center',
    gap: espacos.sm,
  },
  estrelas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacos.xs,
  },
  estrela: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 48,
    minHeight: 48,
  },
  estrelaLeitura: {
    padding: espacos.xs,
  },
  inativo: {
    opacity: 0.6,
  },
  pressionada: {
    transform: [{ scale: 0.92 }],
  },
  erro: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.perigo,
    textAlign: 'center',
  },
}))
