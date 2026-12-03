import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { Model } from 'mongoose';
import type { Repository } from 'typeorm';
import type { Agendamento } from '../agendamentos/entities/agendamento.entity.js';
import type { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import type { NotificacoesService } from '../notificacoes/notificacoes.service.js';
import type { Profissional } from '../profissionais/entities/profissional.entity.js';
import { AvaliacoesPublicasService, nomeAbreviado } from './avaliacoes-publicas.service.js';
import type { AvaliacaoDocument } from './schemas/avaliacao.schema.js';
import type { AvaliacaoVinculoDocument } from './schemas/avaliacao-vinculo.schema.js';

const ID_AVALIACAO = '65f1c0c0c0c0c0c0c0c0c0c0';
const criadaEm = new Date('2030-10-20T10:00:00');

const consulta = <T>(valor: T) => {
  const q = {
    sort: vi.fn(() => q),
    skip: vi.fn(() => q),
    limit: vi.fn(() => q),
    lean: vi.fn(() => q),
    exec: vi.fn(async () => valor),
  };
  return q;
};

function montar({ gestorId = 'gestor-1' } = {}) {
  const documento = {
    _id: ID_AVALIACAO,
    nota: 5,
    comentario: 'Ótimo',
    profissionalId: 'p1',
    agendamentoId: 'a1',
    createdAt: criadaEm,
  };
  const lista = consulta([documento]);
  const avaliacaoModel = {
    aggregate: vi.fn(() => ({ exec: async () => [{ _id: 5, total: 3 }, { _id: 4, total: 1 }] })),
    find: vi.fn(() => lista),
    findById: vi.fn(() => ({ exec: async () => ({ ...documento, toObject: () => documento }) })),
    updateOne: vi.fn(() => ({ exec: async () => ({}) })),
  };
  const vinculoModel = { find: vi.fn(() => consulta([{ agendamentoId: 'a1' }])) };
  const profissionais = {
    find: vi.fn(async () => [{ id: 'p1' }, { id: 'p2' }]),
    findOne: vi.fn(async () => ({ id: 'p1', estabelecimentoId: 'e1' })),
    exists: vi.fn(async () => true),
  };
  const estabelecimentos = {
    existsBy: vi.fn(async () => true),
    findOne: vi.fn(async () => ({ id: 'e1', nome: 'Studio Bella', gestorId })),
  };
  const agendamento = {
    id: 'a1',
    cliente: { usuarioId: 'u-cliente', usuario: { nome: 'Camila', sobrenome: 'rocha' } },
    servico: { nome: 'Corte' },
    profissional: { usuario: { nome: 'Mariana', sobrenome: 'Costa' } },
  };
  const agendamentos = {
    find: vi.fn(async () => [agendamento]),
    findOne: vi.fn(async () => agendamento),
  };
  const notificacoes = { criar: vi.fn(async () => undefined) };
  const service = new AvaliacoesPublicasService(
    avaliacaoModel as unknown as Model<AvaliacaoDocument>,
    vinculoModel as unknown as Model<AvaliacaoVinculoDocument>,
    profissionais as unknown as Repository<Profissional>,
    estabelecimentos as unknown as Repository<Estabelecimento>,
    agendamentos as unknown as Repository<Agendamento>,
    notificacoes as unknown as NotificacoesService,
  );
  return { service, avaliacaoModel, lista, notificacoes, estabelecimentos };
}

describe('nomeAbreviado', () => {
  it('mostra só a inicial do sobrenome', () => {
    expect(nomeAbreviado('Camila', 'rocha')).toBe('Camila R.');
    expect(nomeAbreviado('Camila', '')).toBe('Camila');
    expect(nomeAbreviado(undefined, undefined)).toBe('Cliente');
  });
});

describe('AvaliacoesPublicasService', () => {
  it('lista as avaliações de todos os profissionais do estabelecimento com média e distribuição', async () => {
    const { service, avaliacaoModel, lista } = montar();

    const pagina = await service.listarDoEstabelecimento('e1', 2, 5);

    expect(avaliacaoModel.find).toHaveBeenCalledWith({ profissionalId: { $in: ['p1', 'p2'] } });
    expect(lista.skip).toHaveBeenCalledWith(5);
    expect(lista.limit).toHaveBeenCalledWith(5);
    expect(pagina).toMatchObject({
      media: 4.8,
      total: 4,
      distribuicao: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 3 },
      pagina: 2,
      limite: 5,
    });
    expect(pagina.itens[0]).toEqual({
      id: ID_AVALIACAO,
      nota: 5,
      comentario: 'Ótimo',
      cliente: 'Camila R.',
      servico: 'Corte',
      profissional: 'Mariana Costa',
      createdAt: criadaEm,
      resposta: null,
      respondidaEm: null,
      temFoto: true,
    });
  });

  it('devolve 404 para estabelecimento inexistente', async () => {
    const { service, estabelecimentos } = montar();
    estabelecimentos.existsBy.mockResolvedValueOnce(false);

    await expect(service.listarDoEstabelecimento('x')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deixa o gestor responder e avisa o cliente', async () => {
    const { service, avaliacaoModel, notificacoes } = montar();

    const resposta = await service.responder('gestor-1', ID_AVALIACAO, '  Obrigada!  ');

    expect(avaliacaoModel.updateOne).toHaveBeenCalledWith(
      { _id: ID_AVALIACAO },
      expect.objectContaining({ resposta: 'Obrigada!' }),
    );
    expect(notificacoes.criar).toHaveBeenCalledWith(
      ['u-cliente'],
      'resposta_avaliacao',
      'Studio Bella respondeu sua avaliação',
      'Obrigada!',
    );
    expect(resposta.resposta).toBe('Obrigada!');
  });

  it('não deixa responder avaliação de outro estabelecimento', async () => {
    const { service } = montar({ gestorId: 'outro-gestor' });

    await expect(service.responder('gestor-1', ID_AVALIACAO, 'Oi')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('trata id inválido como avaliação inexistente', async () => {
    const { service } = montar();

    await expect(service.responder('gestor-1', 'nao-e-objectid', 'Oi')).rejects.toBeInstanceOf(NotFoundException);
  });
});
