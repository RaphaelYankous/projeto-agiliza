import { Stack } from 'expo-router'
import { AvaliacoesGestor } from '@/screens/AvaliacoesGestor/AvaliacoesGestor'

export default function RotaAvaliacoes() {
  return (
    <>
      <Stack.Screen options={{ title: 'Avaliações' }} />
      <AvaliacoesGestor />
    </>
  )
}
