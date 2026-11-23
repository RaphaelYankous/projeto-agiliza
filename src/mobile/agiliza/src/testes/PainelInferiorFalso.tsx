import type { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'

type PainelInferiorProps = {
  visivel: boolean
  aoFechar: () => void
  bloqueado?: boolean
  children: ReactNode
}

export function PainelInferior({ visivel, aoFechar, bloqueado = false, children }: PainelInferiorProps) {
  if (!visivel) return null
  return (
    <View>
      {children}
      <Pressable accessibilityRole="button" disabled={bloqueado} onPress={aoFechar}>
        <Text>Fechar painel</Text>
      </Pressable>
    </View>
  )
}
