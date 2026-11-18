import type { ReactNode, Ref } from 'react'
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'

type LayoutAutenticacaoProps = {
  titulo: string
  children: ReactNode
  ref?: Ref<ScrollViewInstance>
}

export function LayoutAutenticacao({ titulo, children, ref }: LayoutAutenticacaoProps) {
  return (
    <SafeAreaView style={styles.pagina} edges={['bottom', 'left', 'right']}>
      <SafeAreaView style={styles.faixa} edges={['top']} />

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
            <Image
              accessible
              source={require('@/assets/images/logo-agiliza.png')}
              style={styles.logo}
              accessibilityRole="image"
              accessibilityLabel="Agiliza"
            />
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

const styles = StyleSheet.create({
  pagina: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  faixa: {
    minHeight: 48,
    backgroundColor: cores.navy,
  },
  flex: {
    flex: 1,
  },
  conteudo: {
    flexGrow: 1,
    alignItems: 'center',
    paddingTop: espacos.lg,
    paddingHorizontal: espacos.md,
    paddingBottom: 48,
  },
  marca: {
    alignItems: 'center',
    marginBottom: espacos.lg,
  },
  logo: {
    width: 128,
    height: 128,
  },
  frase: {
    marginTop: -espacos.sm,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
    textAlign: 'center',
  },
  cartao: {
    alignSelf: 'stretch',
    maxWidth: 500,
    width: '100%',
    marginHorizontal: 'auto',
    paddingVertical: espacos.lg,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.cartao,
  },
  titulo: {
    marginBottom: espacos.lg,
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.navy,
    textAlign: 'center',
  },
})
