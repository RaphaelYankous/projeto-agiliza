import { TextInput } from 'react-native'
import type { CampoDataProps } from '@/components/CampoData/CampoData'

export function CampoData({ rotulo, valor, aoAlterar }: CampoDataProps) {
  return <TextInput accessibilityLabel={rotulo} value={valor} onChangeText={aoAlterar} />
}
