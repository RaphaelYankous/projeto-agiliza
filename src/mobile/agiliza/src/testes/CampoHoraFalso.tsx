import { TextInput } from 'react-native'
import type { CampoHoraProps } from '@/components/CampoHora/CampoHora'

export function CampoHora({ rotulo, valor, aoAlterar }: CampoHoraProps) {
  return <TextInput accessibilityLabel={rotulo} value={valor} onChangeText={aoAlterar} />
}
