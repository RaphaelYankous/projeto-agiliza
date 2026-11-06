import { Profissional } from './entities/profissional.entity.js';

export type ProfissionalDetalhe = {
  id: string;
  nome: string;
  sobrenome: string;
  email: string;
  cpf: string;
  telefone: string;
  servicos: { id: string; nome: string }[];
};

export function detalharProfissional(profissional: Profissional): ProfissionalDetalhe {
  const { nome, sobrenome, email, cpf, telefone } = profissional.usuario;
  return {
    id: profissional.id,
    nome,
    sobrenome,
    email,
    cpf,
    telefone,
    servicos: (profissional.servicos ?? []).map(({ id, nome: nomeServico }) => ({ id, nome: nomeServico })),
  };
}
