import { Stack } from 'expo-router'
import { MeusDadosGestor } from '@/screens/MeusDadosGestor/MeusDadosGestor'

export default function MeusDados() {
  return (
    <>
      <Stack.Screen options={{ title: 'Meus dados' }} />
      <MeusDadosGestor />
    </>
  )
}
