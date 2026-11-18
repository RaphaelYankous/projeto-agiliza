import {
  CalendarDays,
  CalendarX,
  Clock,
  Eye,
  EyeOff,
  Gift,
  House,
  LayoutDashboard,
  Pencil,
  Scissors,
  Search,
  User,
  type LucideIcon,
} from 'lucide-react-native'
import { cores } from '@/styles/tema'

const ICONES = {
  olho: Eye,
  'olho-riscado': EyeOff,
  pessoa: User,
  lapis: Pencil,
  casa: House,
  busca: Search,
  calendario: CalendarDays,
  presente: Gift,
  relogio: Clock,
  'calendario-bloqueado': CalendarX,
  painel: LayoutDashboard,
  tesoura: Scissors,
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
