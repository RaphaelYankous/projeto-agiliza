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
import { cores, espacos, fontes, raios, sombras, tamanhosFonte } from '@/styles/tema'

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
              source={require('@/assets/images/logo-agiliza-escuro.png')}
              style={styles.logo}
              resizeMode="contain"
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

const ALTURA_MARCA = 220

const styles = StyleSheet.create({
  pagina: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  faixa: {
    backgroundColor: cores.navy,
  },
  flex: {
    flex: 1,
  },
  conteudo: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: espacos.md,
    paddingBottom: espacos.xxl,
  },
  // Faixa navy com a logo clara; o cartão sobe por cima dela, como no web.
  marca: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: ALTURA_MARCA,
    marginHorizontal: -espacos.md,
    paddingTop: espacos.md,
    paddingBottom: espacos.xxl + espacos.lg,
    backgroundColor: cores.navy,
    borderBottomLeftRadius: raios.grande,
    borderBottomRightRadius: raios.grande,
  },
  logo: {
    width: 88,
    height: 99,
  },
  frase: {
    marginTop: espacos.md,
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.normal,
    color: cores.sobreNavy,
    textAlign: 'center',
  },
  cartao: {
    alignSelf: 'stretch',
    maxWidth: 500,
    width: '100%',
    marginHorizontal: 'auto',
    marginTop: -espacos.xxl,
    paddingVertical: espacos.lg,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
    borderRadius: raios.grande,
    ...sombras.forte,
  },
  titulo: {
    marginBottom: espacos.lg,
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.navy,
    textAlign: 'center',
  },
})
