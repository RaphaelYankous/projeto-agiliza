import type { NomeIcone } from '@/components/Icone/Icone'
import type { Perfil } from '@/services/sessao'

export type Aba = {
  rota: string
  rotulo: string
  icone: NomeIcone
  habilitada: boolean
  tituloCabecalho?: string
}

export const ABAS: Record<Perfil, Aba[]> = {
  cliente: [
    { rota: 'inicio', rotulo: 'Início', icone: 'casa', habilitada: false },
    { rota: 'busca', rotulo: 'Buscar', icone: 'busca', habilitada: true },
    {
      rota: 'agenda',
      rotulo: 'Agenda',
      icone: 'calendario',
      habilitada: true,
      tituloCabecalho: 'Meus agendamentos',
    },
    { rota: 'fidelidade', rotulo: 'Fidelidade', icone: 'presente', habilitada: true },
    { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
  ],
  profissional: [
    {
      rota: 'agenda',
      rotulo: 'Agenda',
      icone: 'calendario',
      habilitada: true,
      tituloCabecalho: 'Minha agenda',
    },
    { rota: 'horarios', rotulo: 'Disponibilidade', icone: 'relogio', habilitada: true },
    {
      rota: 'bloqueios',
      rotulo: 'Bloqueios',
      icone: 'calendario-bloqueado',
      habilitada: true,
      tituloCabecalho: 'Bloquear horário',
    },
    { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
  ],
  gestor: [
    { rota: 'painel', rotulo: 'Painel', icone: 'painel', habilitada: true },
    { rota: 'agenda', rotulo: 'Agenda', icone: 'calendario', habilitada: true, tituloCabecalho: 'Agenda da equipe' },
    { rota: 'servicos', rotulo: 'Serviços', icone: 'tesoura', habilitada: true },
    { rota: 'fidelidade', rotulo: 'Fidelidade', icone: 'presente', habilitada: true },
    { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
  ],
}

export function primeiraAbaHabilitada(abas: Aba[]): Aba {
  return abas.find((aba) => aba.habilitada) ?? abas[0]
}
