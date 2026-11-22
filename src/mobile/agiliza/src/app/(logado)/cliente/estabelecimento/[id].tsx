import { Stack, useLocalSearchParams } from 'expo-router'
import { ScrollView, StyleSheet, Text } from 'react-native'
import { cores, espacos, fontes, tamanhosFonte } from '@/styles/tema'

export default function DetalhesEstabelecimento() {
  const { id } = useLocalSearchParams<{ id: string }>()

  return (
    <>
      <Stack.Screen options={{ title: 'Detalhes' }} />
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Text accessibilityRole="header" style={styles.titulo}>Detalhes do estabelecimento</Text>
        <Text style={styles.texto}>Confira as informações e serviços disponíveis para agendamento.</Text>
        <Text style={styles.identificador}>Estabelecimento: {id}</Text>
      </ScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  conteudo: { padding: espacos.md, gap: espacos.sm, backgroundColor: cores.fundo },
  titulo: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.titulo, color: cores.texto },
  texto: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  identificador: { marginTop: espacos.md, fontFamily: fontes.media, fontSize: tamanhosFonte.normal, color: cores.texto },
})
