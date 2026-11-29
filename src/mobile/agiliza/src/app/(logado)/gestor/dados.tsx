import { Stack, useLocalSearchParams } from 'expo-router'
import { DadosEstabelecimento } from '@/screens/DadosEstabelecimento/DadosEstabelecimento'

export default function Dados() {
  const { modo } = useLocalSearchParams<{ modo?: string }>()
  const titulo = modo === 'cadastro' ? 'Novo estabelecimento' : 'Dados do estabelecimento'

  return (
    <>
      <Stack.Screen options={{ title: titulo }} />
      <DadosEstabelecimento />
    </>
  )
}
