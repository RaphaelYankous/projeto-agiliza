import { Stack } from 'expo-router'
import { OPCOES_CABECALHO } from './cabecalho'

export function LayoutStacks() {
  return (
    <Stack screenOptions={{ ...OPCOES_CABECALHO, headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  )
}
