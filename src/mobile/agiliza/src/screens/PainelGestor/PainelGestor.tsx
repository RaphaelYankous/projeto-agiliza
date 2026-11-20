import { router } from 'expo-router'
import { ScrollView, StyleSheet, Text } from 'react-native'
import { ItemAtalho } from '@/components/ItemAtalho/ItemAtalho'
import { cores, espacos, fontes, tamanhosFonte } from '@/styles/tema'

export function PainelGestor() {
  return (
    <ScrollView style={styles.pagina} contentContainerStyle={styles.conteudo}>
      <Text style={styles.secao} accessibilityRole="header">
        Gestão
      </Text>
      <ItemAtalho icone="pessoas" rotulo="Profissionais" onPress={() => router.push('/gestor/profissionais')} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  pagina: {
    backgroundColor: cores.fundo,
  },
  conteudo: {
    gap: espacos.md,
    padding: espacos.md,
  },
  secao: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
})
