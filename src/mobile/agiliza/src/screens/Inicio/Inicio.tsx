import { StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Botao } from '@/components/Botao/Botao'
import { useAuth } from '@/contexts/AuthContext'
import { ROTULO_PERFIL } from '@/services/sessao'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'

export function Inicio() {
  const { usuario, sair } = useAuth()

  return (
    <SafeAreaView style={styles.pagina} edges={['bottom', 'left', 'right']}>
      <SafeAreaView style={styles.faixa} edges={['top']} />

      <View style={styles.conteudo}>
        <View style={styles.cartao}>
          <Text style={styles.titulo} accessibilityRole="header">
            Início
          </Text>
          {usuario && (
            <View style={styles.perfil}>
              <Text style={styles.rotulo}>Perfil</Text>
              <Text style={styles.valor}>{ROTULO_PERFIL[usuario.perfil]}</Text>
            </View>
          )}
          <Botao variante="secundario" larguraTotal onPress={sair}>
            Sair
          </Botao>
        </View>
      </View>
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
  conteudo: {
    flex: 1,
    alignItems: 'center',
    paddingTop: espacos.xl,
    paddingHorizontal: espacos.md,
  },
  cartao: {
    width: '100%',
    maxWidth: 500,
    gap: espacos.lg,
    paddingVertical: espacos.lg,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.cartao,
  },
  titulo: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.navy,
    textAlign: 'center',
  },
  perfil: {
    alignItems: 'center',
    gap: espacos.xs,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  valor: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
})
