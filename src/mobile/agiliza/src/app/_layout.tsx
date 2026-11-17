import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { AuthProvider } from '@/contexts/AuthProvider'

void SplashScreen.preventAutoHideAsync()

function Rotas() {
  const { usuario, carregando } = useAuth()
  const [fontesCarregadas, erroFontes] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  })
  const pronto = (fontesCarregadas || !!erroFontes) && !carregando

  useEffect(() => {
    if (pronto) void SplashScreen.hideAsync()
  }, [pronto])

  if (!pronto) return null

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!usuario}>
        <Stack.Screen name="(publico)/index" />
        <Stack.Screen name="(publico)/cadastro" />
      </Stack.Protected>
      <Stack.Protected guard={!!usuario}>
        <Stack.Screen name="(logado)/inicio" />
      </Stack.Protected>
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Rotas />
    </AuthProvider>
  )
}
