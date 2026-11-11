import { StyleSheet, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export function AreaLogada() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.texto}>Área logada (provisória)</Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  texto: {
    fontSize: 18,
  },
})
