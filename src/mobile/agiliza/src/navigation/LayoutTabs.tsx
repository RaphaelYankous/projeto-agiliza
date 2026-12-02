import { Tabs, type BottomTabBarButtonProps } from 'expo-router/js-tabs'
import { PlatformPressable } from 'expo-router/react-navigation'
import { StyleSheet } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { cores, fontes, sombras } from '@/styles/tema'
import { OPCOES_CABECALHO } from './cabecalho'
import type { Aba } from './tabs'

type LayoutTabsProps = {
  abas: Aba[]
}

function BotaoAbaDesabilitada({ href, onPress, onLongPress, style, ...props }: BottomTabBarButtonProps) {
  return <PlatformPressable {...props} disabled aria-disabled style={[style, styles.desabilitada]} />
}

export function LayoutTabs({ abas }: LayoutTabsProps) {
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        ...OPCOES_CABECALHO,
        tabBarActiveTintColor: cores.navy,
        tabBarInactiveTintColor: cores.textoSuave,
        tabBarStyle: styles.barra,
        tabBarLabelStyle: styles.rotulo,
      }}
    >
      {abas.map((aba) => (
        <Tabs.Screen
          key={aba.rota}
          name={aba.rota}
          options={{
            title: aba.tituloCabecalho ?? aba.rotulo,
            tabBarLabel: aba.rotulo,
            tabBarIcon: ({ color, size }) => <Icone nome={aba.icone} cor={color as string} tamanho={size} />,
            ...(!aba.habilitada && { tabBarButton: BotaoAbaDesabilitada }),
          }}
          listeners={aba.habilitada ? undefined : { tabPress: (evento) => evento.preventDefault() }}
        />
      ))}
    </Tabs>
  )
}

const styles = StyleSheet.create({
  barra: {
    backgroundColor: cores.superficie,
    borderTopWidth: 0,
    ...sombras.barraInferior,
  },
  rotulo: {
    fontFamily: fontes.seminegrito,
  },
  desabilitada: {
    opacity: 0.4,
  },
})
