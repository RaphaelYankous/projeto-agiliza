import type { ReactNode, Ref } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, Text, View, type ScrollViewInstance } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Marca } from '@/components/Marca/Marca'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

type LayoutAutenticacaoProps = {
  titulo: string
  children: ReactNode
  ref?: Ref<ScrollViewInstance>
}

export function LayoutAutenticacao({ titulo, children, ref }: LayoutAutenticacaoProps) {
  const styles = useEstilos()
  return (
    <SafeAreaView style={styles.pagina} edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        testID="evitar-teclado"
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={ref}
          testID="rolagem-autenticacao"
          contentContainerStyle={styles.conteudo}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.marca}>
            <Marca tamanho={30} />
            <Text style={styles.frase}>Agende seu horário em segundos</Text>
          </View>

          <View style={styles.cartao}>
            <Text style={styles.titulo} accessibilityRole="header">
              {titulo}
            </Text>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const useEstilos = criarEstilos((cores) => ({
  pagina: {
    flex: 1,
    backgroundColor: cores.superficie,
  },
  flex: {
    flex: 1,
  },
  conteudo: {
    flexGrow: 1,
    paddingHorizontal: espacos.lg,
    paddingTop: espacos.xl,
    paddingBottom: espacos.xxl,
  },
  marca: {
    alignItems: 'flex-start',
    gap: espacos.sm,
    marginBottom: espacos.xl,
  },
  frase: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  cartao: {
    alignSelf: 'stretch',
    maxWidth: 500,
    width: '100%',
    marginHorizontal: 'auto',
  },
  titulo: {
    marginBottom: espacos.lg,
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.titulo,
    letterSpacing: -0.4,
    color: cores.texto,
  },
}))
