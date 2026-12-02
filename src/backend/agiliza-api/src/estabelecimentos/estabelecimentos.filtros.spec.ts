import 'reflect-metadata';
import type { Model } from 'mongoose';
import type { Repository } from 'typeorm';
import type { Avaliacao, AvaliacaoDocument } from '../avaliacoes/schemas/avaliacao.schema.js';
import type { Profissional } from '../profissionais/entities/profissional.entity.js';
import type { Servico } from '../servicos/entities/servico.entity.js';
import { dadosEstabelecimento } from '../../test/helpers/fixtures.js';
import { repositoryMock } from '../../test/helpers/mocks.js';
import { Estabelecimento } from './entities/estabelecimento.entity.js';
import { EstabelecimentosService } from './estabelecimentos.service.js';

function criar(id: string, nome: string, dados: Partial<Estabelecimento> = {}) {
  return Object.assign(new Estabelecimento(), { ...dadosEstabelecimento, id, nome, ...dados });
}

const SEMPRE_ABERTO = { horarioAbertura: '00:00:00', horarioFechamento: '23:59:00', diasFuncionamento: [] };
const NUNCA_ABERTO = { horarioAbertura: '00:00:00', horarioFechamento: '00:00:00', diasFuncionamento: [] };

function montar(estabelecimentos: Estabelecimento[]) {
  const repository = repositoryMock(estabelecimentos[0]);
  repository.find.mockResolvedValue(estabelecimentos);
  const servicos = [
    { id: 's1', estabelecimentoId: 'a', nome: 'Corte masculino', preco: 4000 },
    { id: 's2', estabelecimentoId: 'b', nome: 'Manicure', preco: 3000 },
    { id: 's3', estabelecimentoId: 'c', nome: 'Limpeza de pele', preco: 9000 },
  ] as Servico[];
  const profissionais = [
    { id: 'pa', estabelecimentoId: 'a' },
    { id: 'pb', estabelecimentoId: 'b' },
    { id: 'pc', estabelecimentoId: 'c' },
  ] as Profissional[];
  const avaliacoes = [
    { profissionalId: 'pa', nota: 5 },
    { profissionalId: 'pb', nota: 3 },
    { profissionalId: 'pc', nota: 4 },
  ] as Avaliacao[];
  const service = new EstabelecimentosService(
    repository as unknown as Repository<Estabelecimento>,
    { find: async () => servicos } as unknown as Repository<Servico>,
    { find: async () => profissionais } as unknown as Repository<Profissional>,
    { find: () => ({ exec: async () => avaliacoes }) } as unknown as Model<AvaliacaoDocument>,
  );
  return { service, repository };
}

const TRES = [
  criar('a', 'Alpha', { ...SEMPRE_ABERTO, categoria: 'barba' }),
  criar('b', 'Beta', { ...NUNCA_ABERTO, categoria: 'unhas' }),
  criar('c', 'Gama', { ...SEMPRE_ABERTO, categoria: 'estetica' }),
];

describe('EstabelecimentosService.buscarPaginado', () => {
  it('informa categoria, serviços oferecidos e se está aberto agora', async () => {
    const { service } = montar(TRES);

    const { itens } = await service.buscarPaginado({ ordenarPor: 'nome' });

    expect(itens.map((item) => [item.id, item.categoria, item.abertoAgora])).toEqual([
      ['a', 'barba', true],
      ['b', 'unhas', false],
      ['c', 'estetica', true],
    ]);
    expect(itens[0].servicos).toEqual(['Corte masculino']);
  });

  it('filtra pela categoria na consulta ao banco', async () => {
    const { service, repository } = montar(TRES);

    await service.buscarPaginado({ categoria: 'unhas' });

    expect(repository.find).toHaveBeenCalledWith({ where: { categoria: 'unhas' } });
  });

  it('filtra por serviço sem diferenciar acentos e maiúsculas', async () => {
    const { service } = montar(TRES);

    const { itens, total } = await service.buscarPaginado({ servico: 'LIMPEZA' });

    expect(total).toBe(1);
    expect(itens[0].id).toBe('c');
  });

  it('filtra por nota mínima e por aberto agora', async () => {
    const { service } = montar(TRES);

    const porNota = await service.buscarPaginado({ notaMinima: '4', ordenarPor: 'nome' });
    const abertos = await service.buscarPaginado({ abertoAgora: 'true', ordenarPor: 'nome' });

    expect(porNota.itens.map((item) => item.id)).toEqual(['a', 'c']);
    expect(abertos.itens.map((item) => item.id)).toEqual(['a', 'c']);
  });

  it('pagina depois de ordenar e devolve o total sem paginação', async () => {
    const { service } = montar(TRES);

    const pagina2 = await service.buscarPaginado({ ordenarPor: 'nome', limite: '2', pagina: '2' });

    expect(pagina2).toMatchObject({ total: 3, pagina: 2, limite: 2 });
    expect(pagina2.itens.map((item) => item.id)).toEqual(['c']);
  });

  it('resume estabelecimentos específicos na ordem pedida', async () => {
    const { service } = montar(TRES);

    const resumo = await service.resumirPorIds(['c', 'a', 'inexistente']);

    expect(resumo.map((item) => item.id)).toEqual(['c', 'a']);
    expect(resumo[0].avaliacaoMedia).toBe(4);
  });
});
