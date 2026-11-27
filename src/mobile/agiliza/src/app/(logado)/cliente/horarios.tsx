import { Stack } from 'expo-router'
import { EscolhaHorarios } from '@/screens/EscolhaHorarios/EscolhaHorarios'

export default function RotaEscolhaHorarios() {
  return (
    <>
      <Stack.Screen options={{ title: 'Escolher horário' }} />
      <EscolhaHorarios />
    </>
  )
}
