import { Pressable, StyleSheet, Text, View } from 'react-native'
import { PainelInferior } from '@/components/PainelInferior/PainelInferior'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

export type OpcaoMenu = {
  rotulo: string
  aoEscolher: () => void
  perigo?: boolean
}

type MenuInferiorProps = {
  visivel: boolean
  aoFechar: () => void
  opcoes: OpcaoMenu[]
}

export function MenuInferior({ visivel, aoFechar, opcoes }: MenuInferiorProps) {
  const styles = useEstilos()
  const escolher = (opcao: OpcaoMenu) => {
    aoFechar()
    opcao.aoEscolher()
  }

  return (
    <PainelInferior visivel={visivel} aoFechar={aoFechar}>
      <View style={styles.opcoes}>
        {opcoes.map((opcao) => (
          <Pressable
            key={opcao.rotulo}
            accessibilityRole="button"
            onPress={() => escolher(opcao)}
            style={({ pressed }) => [styles.opcao, pressed && styles.pressionado]}
          >
            <Text style={[styles.texto, opcao.perigo && styles.perigo]}>{opcao.rotulo}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={aoFechar}
        style={({ pressed }) => [styles.opcao, styles.cancelar, pressed && styles.pressionado]}
      >
        <Text style={[styles.texto, styles.textoCancelar]}>Cancelar</Text>
      </Pressable>
    </PainelInferior>
  )
}

const useEstilos = criarEstilos((cores) => ({
  opcoes: {
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.cartao,
    overflow: 'hidden',
  },
  opcao: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.borda,
  },
  cancelar: {
    marginTop: espacos.sm,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.cartao,
  },
  pressionado: {
    backgroundColor: cores.fundo,
  },
  texto: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  perigo: {
    color: cores.perigo,
  },
  textoCancelar: {
    fontFamily: fontes.seminegrito,
  },
}))
