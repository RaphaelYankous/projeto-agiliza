import { Eye, EyeOff, Pencil, User, type LucideIcon } from 'lucide-react-native'
import { cores } from '@/styles/tema'

const ICONES = {
  olho: Eye,
  'olho-riscado': EyeOff,
  pessoa: User,
  lapis: Pencil,
} satisfies Record<string, LucideIcon>

export type NomeIcone = keyof typeof ICONES

type IconeProps = {
  nome: NomeIcone
  tamanho?: number
  cor?: string
}

export function Icone({ nome, tamanho = 20, cor = cores.texto }: IconeProps) {
  const Componente = ICONES[nome]
  return <Componente testID={`icone-${nome}`} size={tamanho} color={cor} strokeWidth={2} />
}
