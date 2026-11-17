import type { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'

type PainelInferiorProps = {
  visivel: boolean
  aoFechar: () => void
  children: ReactNode
}

export function PainelInferior({ visivel, aoFechar, children }: PainelInferiorProps) {
  if (!visivel) return null
  return (
    <View>
      {children}
      <Pressable accessibilityRole="button" onPress={aoFechar}>
        <Text>Fechar painel</Text>
      </Pressable>
    </View>
  )
}
