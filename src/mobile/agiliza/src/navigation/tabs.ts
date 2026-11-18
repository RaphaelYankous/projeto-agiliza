import type { NomeIcone } from '@/components/Icone/Icone'
import type { Perfil } from '@/services/sessao'

export type Aba = {
  rota: string
  rotulo: string
  icone: NomeIcone
  habilitada: boolean
}

export const ABAS: Record<Perfil, Aba[]> = {
  cliente: [
    { rota: 'inicio', rotulo: 'Início', icone: 'casa', habilitada: false },
    { rota: 'busca', rotulo: 'Busca', icone: 'busca', habilitada: false },
    { rota: 'agenda', rotulo: 'Agenda', icone: 'calendario', habilitada: false },
    { rota: 'fidelidade', rotulo: 'Fidelidade', icone: 'presente', habilitada: false },
    { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
  ],
  profissional: [
    { rota: 'inicio', rotulo: 'Início', icone: 'casa', habilitada: false },
    { rota: 'agenda', rotulo: 'Agenda', icone: 'calendario', habilitada: false },
    { rota: 'horarios', rotulo: 'Horários', icone: 'relogio', habilitada: false },
    { rota: 'bloqueios', rotulo: 'Bloqueios', icone: 'calendario-bloqueado', habilitada: false },
    { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
  ],
  gestor: [
    { rota: 'painel', rotulo: 'Painel', icone: 'painel', habilitada: false },
    { rota: 'agenda', rotulo: 'Agenda', icone: 'calendario', habilitada: false },
    { rota: 'servicos', rotulo: 'Serviços', icone: 'tesoura', habilitada: false },
    { rota: 'fidelidade', rotulo: 'Fidelidade', icone: 'presente', habilitada: false },
    { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
  ],
}

export function primeiraAbaHabilitada(abas: Aba[]): Aba {
  return abas.find((aba) => aba.habilitada) ?? abas[0]
}
