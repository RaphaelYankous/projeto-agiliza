import { Stack } from 'expo-router'
import { FotosEstabelecimento } from '@/screens/FotosEstabelecimento/FotosEstabelecimento'

export default function Fotos() {
  return (
    <>
      <Stack.Screen options={{ title: 'Fotos do estabelecimento' }} />
      <FotosEstabelecimento />
    </>
  )
}
