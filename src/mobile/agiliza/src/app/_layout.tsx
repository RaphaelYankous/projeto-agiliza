import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter'
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { useAuth } from '@/contexts/AuthContext'
import { AuthProvider } from '@/contexts/AuthProvider'
import { useTema } from '@/contexts/TemaContext'
import { TemaProvider } from '@/contexts/TemaProvider'
import { ToastProvider } from '@/contexts/ToastProvider'
import { FavoritosProvider } from '@/contexts/FavoritosContext'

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
      <Stack.Protected guard={usuario?.perfil === 'cliente'}>
        <Stack.Screen name="(logado)/cliente" />
      </Stack.Protected>
      <Stack.Protected guard={usuario?.perfil === 'profissional'}>
        <Stack.Screen name="(logado)/profissional" />
      </Stack.Protected>
      <Stack.Protected guard={usuario?.perfil === 'gestor'}>
        <Stack.Screen name="(logado)/gestor" />
      </Stack.Protected>
    </Stack>
  )
}

function FundoDoTema({ children }: { children: ReactNode }) {
  const { cores } = useTema()
  return <View style={[styles.raiz, { backgroundColor: cores.fundo }]}>{children}</View>
}

export default function RootLayout() {
  return (
    <TemaProvider>
      <FundoDoTema>
        <GestureHandlerRootView style={styles.raiz}>
          <KeyboardProvider>
            <BottomSheetModalProvider>
              <AuthProvider>
                <ToastProvider>
                  <FavoritosProvider>
                    <StatusBar style="light" />
                    <Rotas />
                  </FavoritosProvider>
                </ToastProvider>
              </AuthProvider>
            </BottomSheetModalProvider>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </FundoDoTema>
    </TemaProvider>
  )
}

const styles = StyleSheet.create({
  raiz: {
    flex: 1,
  },
})
