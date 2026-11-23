import { Stack } from 'expo-router'
import { NovoProfissional } from '@/screens/NovoProfissional/NovoProfissional'

export default function NovoProfissionalRota() {
  return (
    <>
      <Stack.Screen options={{ title: 'Novo profissional' }} />
      <NovoProfissional />
    </>
  )
}
