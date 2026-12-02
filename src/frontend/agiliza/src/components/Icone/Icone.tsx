import {
  ArrowLeft,
  ArrowRight,
  Ban,
  Bell,
  Calendar,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleUser,
  CircleX,
  Clock,
  Eye,
  EyeOff,
  Gift,
  Grid3x3,
  Heart,
  House,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Monitor,
  Moon,
  Sun,
  Menu,
  Pencil,
  Scissors,
  Search,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  Undo,
  User,
  Users,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react'

const ICONES = {
  menu: Menu,
  sino: Bell,
  inicio: House,
  buscar: Search,
  agenda: Calendar,
  bloqueio: Ban,
  painel: Grid3x3,
  pessoa: User,
  tesoura: Scissors,
  usuario: CircleUser,
  sair: LogOut,
  olho: Eye,
  'olho-riscado': EyeOff,
  estrela: Star,
  local: MapPin,
  fechar: X,
  'seta-direita': ChevronRight,
  'seta-esquerda': ChevronLeft,
  'seta-baixo': ChevronDown,
  voltar: ArrowLeft,
  relogio: Clock,
  lapis: Pencil,
  lixeira: Trash2,
  desfazer: Undo,
  loja: Store,
  email: Mail,
  whatsapp: MessageCircle,
  presente: Gift,
  equipe: Users,
  grafico: ChartColumn,
  confirmar: Check,
  raio: Zap,
  coracao: Heart,
  escudo: ShieldCheck,
  'seta-avancar': ArrowRight,
  erro: CircleX,
  sol: Sun,
  lua: Moon,
  monitor: Monitor,
} satisfies Record<string, LucideIcon>

export type NomeIcone = keyof typeof ICONES

type IconeProps = {
  nome: NomeIcone
  tamanho?: number
  preenchido?: boolean
}

export function Icone({ nome, tamanho = 20, preenchido = false }: IconeProps) {
  const Desenho = ICONES[nome]
  return (
    <Desenho
      size={tamanho}
      strokeWidth={2}
      fill={preenchido ? 'currentColor' : 'none'}
      aria-hidden="true"
      focusable="false"
    />
  )
}
