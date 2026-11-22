import { LayoutTabs } from '@/navigation/LayoutTabs'
import { ABAS } from '@/navigation/tabs'

export const unstable_settings = { anchor: 'perfil' }

export default function Layout() {
  return <LayoutTabs abas={ABAS.cliente} />
}
