import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

const usuarioLogado = false

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={usuarioLogado}>
          <Stack.Screen name="(logado)/inicio" />
        </Stack.Protected>
      </Stack>
    </>
  )
}
