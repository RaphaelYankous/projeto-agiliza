import { Stack } from 'expo-router'
import { EditarProfissional } from '@/screens/EditarProfissional/EditarProfissional'

export default function EditarProfissionalRota() {
  return (
    <>
      <Stack.Screen options={{ title: 'Editar profissional' }} />
      <EditarProfissional />
    </>
  )
}
