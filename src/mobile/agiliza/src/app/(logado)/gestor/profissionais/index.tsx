import { Stack } from 'expo-router'
import { ProfissionaisGestor } from '@/screens/ProfissionaisGestor/ProfissionaisGestor'

export default function Profissionais() {
  return (
    <>
      <Stack.Screen options={{ title: 'Profissionais' }} />
      <ProfissionaisGestor />
    </>
  )
}
