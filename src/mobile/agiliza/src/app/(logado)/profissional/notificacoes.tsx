import { Stack } from 'expo-router'
import { Notificacoes } from '@/screens/Notificacoes/Notificacoes'

export default function RotaNotificacoes() {
  return (
    <>
      <Stack.Screen options={{ title: 'Notificações' }} />
      <Notificacoes />
    </>
  )
}
