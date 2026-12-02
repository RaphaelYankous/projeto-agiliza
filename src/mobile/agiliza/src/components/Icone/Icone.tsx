import {
  Bell,
  ChartColumn,
  Heart,
  RotateCcw,
  Zap,
  Moon,
  Smartphone,
  Sun,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  CalendarX,
  CircleHelp,
  Check,
  Clock,
  Eye,
  EyeOff,
  Gift,
  House,
  Image,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Scissors,
  Search,
  Star,
  Store,
  Trash2,
  TriangleAlert,
  User,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react-native'
import { useCores } from '@/contexts/TemaContext'

const ICONES = {
  olho: Eye,
  'olho-riscado': EyeOff,
  pessoa: User,
  pessoas: Users,
  lapis: Pencil,
  casa: House,
  busca: Search,
  calendario: CalendarDays,
  presente: Gift,
  relogio: Clock,
  'calendario-bloqueado': CalendarX,
  painel: LayoutDashboard,
  sair: LogOut,
  tesoura: Scissors,
  estrela: Star,
  lixeira: Trash2,
  mais: Plus,
  atencao: TriangleAlert,
  informacao: Info,
  'seta-esquerda': ChevronLeft,
  'seta-direita': ChevronRight,
  local: MapPin,
  confirmar: Check,
  fechar: X,
  loja: Store,
  imagem: Image,
  telefone: Phone,
  camera: Camera,
  ajuda: CircleHelp,
  sino: Bell,
  coracao: Heart,
  grafico: ChartColumn,
  refazer: RotateCcw,
  raio: Zap,
  sol: Sun,
  lua: Moon,
  celular: Smartphone,
  email: Mail,
  whatsapp: MessageCircle,
} satisfies Record<string, LucideIcon>

export type NomeIcone = keyof typeof ICONES

type IconeProps = {
  nome: NomeIcone
  tamanho?: number
  cor?: string
  preenchido?: boolean
}

export function Icone({ nome, tamanho = 20, cor: corInformada, preenchido = false }: IconeProps) {
  const cores = useCores()
  const cor = corInformada ?? cores.texto
  const Componente = ICONES[nome]
  return <Componente testID={`icone-${nome}`} size={tamanho} color={cor} fill={preenchido ? cor : 'none'} strokeWidth={2} />
}
