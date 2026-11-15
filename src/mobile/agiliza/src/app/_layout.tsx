import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

const usuarioLogado = false

export default function RootLayout() {
  const [fontesCarregadas, erroFontes] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  })

  if (!fontesCarregadas && !erroFontes) return null

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={usuarioLogado}>
          <Stack.Screen name="(logado)/inicio" />
        </Stack.Protected>
      </Stack>
    </>
  )
}
