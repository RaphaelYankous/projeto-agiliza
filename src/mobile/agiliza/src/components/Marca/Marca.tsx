import { Text, View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { useTema } from '@/contexts/TemaContext'
import { fontes } from '@/styles/tema'

type MarcaProps = {
  tamanho?: number
  somenteSimbolo?: boolean
}

/** Marca do Agiliza: símbolo vetorial + nome. Mesmo desenho do web e do ícone do app. */
export function Marca({ tamanho = 28, somenteSimbolo = false }: MarcaProps) {
  const { cores, escuro } = useTema()
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Agiliza"
      style={{ flexDirection: 'row', alignItems: 'center', gap: tamanho * 0.35 }}
    >
      <Svg width={tamanho} height={tamanho} viewBox="0 0 32 32">
        <Rect width={32} height={32} rx={8} fill={escuro ? '#1b4a58' : '#072f3b'} />
        <Path d="M9 23.5 15.2 8.5h1.6L23 23.5" fill="none" stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M11.6 18.2l2.6 2.6 6.2-6.2" fill="none" stroke={cores.coral} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      {!somenteSimbolo && (
        <Text style={{ fontFamily: fontes.negrito, fontSize: tamanho * 0.72, letterSpacing: -0.4, color: cores.texto }}>
          Agiliza
        </Text>
      )}
    </View>
  )
}
