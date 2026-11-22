import type { AvaliacoesProfissional, MeuPerfilProfissional } from '@/services/perfilProfissionalService'

export const PERFIL_PROFISSIONAL: MeuPerfilProfissional = {
  nome: 'Carla',
  sobrenome: 'Mendes',
  funcao: 'Profissional',
  estabelecimento: 'Barbearia Silva',
  foto: null,
  horarioAbertura: '08:00',
  horarioFechamento: '19:00',
  servicos: [{ id: 's-1', nome: 'Corte', preco: 3500, duracao: 30 }],
}

export const AVALIACOES_PROFISSIONAL: AvaliacoesProfissional = {
  media: 4.5,
  quantidade: 2,
  avaliacoes: [
    { id: 'a-1', nota: 5, comentario: 'Ótimo atendimento!' },
    { id: 'a-2', nota: 4, comentario: '' },
  ],
}
