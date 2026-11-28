import { Stack } from 'expo-router'
import { DadosEstabelecimento } from '@/screens/DadosEstabelecimento/DadosEstabelecimento'

export default function Dados() {
  return (
    <>
      <Stack.Screen options={{ title: 'Dados do estabelecimento' }} />
      <DadosEstabelecimento />
    </>
  )
}
