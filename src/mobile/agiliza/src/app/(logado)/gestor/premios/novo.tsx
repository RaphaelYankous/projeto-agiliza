import { Stack, useLocalSearchParams } from 'expo-router'
import { FormularioPremio } from '@/screens/FormularioPremio/FormularioPremio'

export default function NovoPremio() {
  const { estabelecimentoId } = useLocalSearchParams<{ estabelecimentoId: string }>()

  return (
    <>
      <Stack.Screen options={{ title: 'Novo prêmio' }} />
      <FormularioPremio estabelecimentoId={estabelecimentoId} />
    </>
  )
}
