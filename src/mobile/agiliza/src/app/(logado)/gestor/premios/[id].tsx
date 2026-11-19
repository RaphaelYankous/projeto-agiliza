import { Stack, useLocalSearchParams } from 'expo-router'
import { FormularioPremio } from '@/screens/FormularioPremio/FormularioPremio'

type Parametros = {
  id: string
  estabelecimentoId: string
  servicoId: string
  desconto: string
  pontos: string
}

export default function EditarPremio() {
  const { id, estabelecimentoId, servicoId, desconto, pontos } = useLocalSearchParams<Parametros>()

  return (
    <>
      <Stack.Screen options={{ title: 'Editar prêmio' }} />
      <FormularioPremio
        estabelecimentoId={estabelecimentoId}
        premio={{ id, servicoId, desconto: Number(desconto), pontos: Number(pontos) }}
      />
    </>
  )
}
