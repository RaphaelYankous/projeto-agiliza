import { Tabs, type BottomTabBarButtonProps } from 'expo-router/js-tabs'
import { PlatformPressable } from 'expo-router/react-navigation'
import { Icone } from '@/components/Icone/Icone'
import { fontes } from '@/styles/tema'
import { opcoesCabecalho } from './cabecalho'
import { SinoCabecalho } from './SinoCabecalho'
import type { Aba } from './tabs'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type LayoutTabsProps = {
  abas: Aba[]
}

function BotaoAbaDesabilitada({ href, onPress, onLongPress, style, ...props }: BottomTabBarButtonProps) {
  const styles = useEstilos()
  return <PlatformPressable {...props} disabled aria-disabled style={[style, styles.desabilitada]} />
}

export function LayoutTabs({ abas }: LayoutTabsProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        ...opcoesCabecalho(cores),
        headerRight: () => <SinoCabecalho />,
        tabBarActiveTintColor: cores.texto,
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

const useEstilos = criarEstilos((cores, sombras) => ({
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
}))
