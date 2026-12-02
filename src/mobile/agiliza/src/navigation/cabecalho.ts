import { fontes, type Cores } from '@/styles/tema'

export function opcoesCabecalho(cores: Cores) {
  return {
    headerStyle: { backgroundColor: cores.navy },
    headerTintColor: cores.branco,
    headerShadowVisible: false,
    headerTitleStyle: { fontFamily: fontes.negrito, color: cores.branco },
  }
}
