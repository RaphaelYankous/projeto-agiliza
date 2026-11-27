import { Stack, useLocalSearchParams } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { cores } from '@/styles/tema'

export default function PremiosDoEstabelecimento() {
  const { nome } = useLocalSearchParams<{ id: string; nome?: string }>()

  return (
    <>
      <Stack.Screen options={{ title: nome ?? 'Prêmios' }} />
      <View style={styles.pagina} testID="premios-do-estabelecimento" />
    </>
  )
}

const styles = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: cores.fundo },
})
