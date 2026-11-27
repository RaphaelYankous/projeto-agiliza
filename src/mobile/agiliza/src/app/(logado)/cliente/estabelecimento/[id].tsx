import { Stack } from 'expo-router'
import { DetalhesEstabelecimento as DetalhesEstabelecimentoTela } from '@/screens/DetalhesEstabelecimento/DetalhesEstabelecimento'

export default function DetalhesEstabelecimento() {
  return (
    <>
      <Stack.Screen options={{ title: 'Detalhes' }} />
      <DetalhesEstabelecimentoTela />
    </>
  )
}
