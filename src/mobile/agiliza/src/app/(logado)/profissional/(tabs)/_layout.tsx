import { LayoutTabs } from '@/navigation/LayoutTabs'
import { ABAS, primeiraAbaHabilitada } from '@/navigation/tabs'

export const unstable_settings = { anchor: primeiraAbaHabilitada(ABAS.profissional).rota }

export default function Layout() {
  return <LayoutTabs abas={ABAS.profissional} />
}
