import { Stack } from 'expo-router'
import { FaleConosco } from '@/screens/FaleConosco/FaleConosco'

export default function RotaFaleConosco() {
  return (
    <>
      <Stack.Screen options={{ title: 'Fale Conosco' }} />
      <FaleConosco />
    </>
  )
}
