import { fontes, type Cores } from '@/styles/tema'

// Cabeçalho claro (superfície + linha fina), igual ao web: o conteúdo é o destaque.
export function opcoesCabecalho(cores: Cores) {
  return {
    headerStyle: { backgroundColor: cores.superficie },
    headerTintColor: cores.texto,
    headerShadowVisible: true,
    headerTitleAlign: 'left' as const,
    headerTitleStyle: { fontFamily: fontes.seminegrito, fontSize: 17, color: cores.texto },
  }
}
