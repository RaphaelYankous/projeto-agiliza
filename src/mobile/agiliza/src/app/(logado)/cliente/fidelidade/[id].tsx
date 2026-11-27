import { useLocalSearchParams } from 'expo-router'
import { PremiosEstabelecimento } from '@/screens/PremiosEstabelecimento/PremiosEstabelecimento'

export default function PremiosDoEstabelecimento() {
  const { id, nome } = useLocalSearchParams<{ id: string; nome?: string }>()

  return <PremiosEstabelecimento id={id} nome={nome} />
}
