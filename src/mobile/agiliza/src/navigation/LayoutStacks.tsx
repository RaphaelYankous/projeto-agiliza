import { Stack } from 'expo-router'
import { useCores } from '@/contexts/TemaContext'
import { opcoesCabecalho } from './cabecalho'

export function LayoutStacks() {
  const cores = useCores()
  return (
    <Stack screenOptions={{ ...opcoesCabecalho(cores), headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  )
}
