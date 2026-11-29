import { Stack } from 'expo-router'
import { MeusDadosCliente } from '@/screens/MeusDadosCliente/MeusDadosCliente'

export default function RotaMeusDados() {
  return (
    <>
      <Stack.Screen options={{ title: 'Meus dados' }} />
      <MeusDadosCliente />
    </>
  )
}
