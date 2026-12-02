import { NotFoundException } from '@nestjs/common';
import type { Model } from 'mongoose';
import type { DataSource } from 'typeorm';
import { DisponibilidadeProfissional } from '../agenda/entities/disponibilidade-profissional.entity.js';
import { StatusAgendamento, type Agendamento } from '../agendamentos/entities/agendamento.entity.js';
import type { AvaliacaoDocument } from '../avaliacoes/schemas/avaliacao.schema.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Profissional } from '../profissionais/entities/profissional.entity.js';
import { EstatisticasService } from './estatisticas.service.js';

const { PENDENTE, CONCLUIDO, CANCELADO, NAO_COMPARECEU } = StatusAgendamento;

// Período de 7 dias: 14/10/2030 (segunda) a 20/10/2030; o anterior vai de 07 a 13/10.
const DE = '2030-10-14';
const ATE = '2030-10-20';

function ag(id: string, dia: number, hora: number, status: StatusAgendamento, extra: Partial<Agendamento> = {}) {
  const inicio = new Date(2030, 9, dia, hora, 0);
  return {
    id,
    status,
    clienteId: 'c-novo',
    profissionalId: 'p1',
    dataHoraInicio: inicio,
    dataHoraFim: new Date(inicio.getTime() + 60 * 60_000),
    servico: { id: 's-corte', nome: 'Corte', preco: 5000 },
    ...extra,
  } as Agendamento;
}

const AGENDAMENTOS = [
  ag('1', 14, 10, CONCLUIDO),
  ag('2', 14, 10, CONCLUIDO, { profissionalId: 'p2', clienteId: 'c-antigo', servico: { id: 's-barba', nome: 'Barba', preco: 3000 } as never }),
  ag('3', 15, 15, PENDENTE),
  ag('4', 16, 9, CANCELADO),
  ag('5', 17, 11, NAO_COMPARECEU),
  // período anterior
  ag('6', 9, 10, CONCLUIDO, { clienteId: 'c-antigo' }),
];

function montar({ temEstabelecimento = true } = {}) {
  const qb = {
    withDeleted: vi.fn(() => qb),
    innerJoin: vi.fn(() => qb),
    leftJoin: vi.fn(() => qb),
    select: vi.fn(() => qb),
    where: vi.fn(() => qb),
    andWhere: vi.fn(() => qb),
    groupBy: vi.fn(() => qb),
    getMany: vi.fn(async () => AGENDAMENTOS),
    getRawMany: vi.fn(async () => [{ clienteId: 'c-antigo' }]),
  };
  const manager = {
    findOne: vi.fn(async (entidade: unknown) => {
      if (entidade === Estabelecimento) return temEstabelecimento ? { id: 'e1' } : null;
      if (entidade === Profissional) return { id: 'p1' };
      return null;
    }),
    find: vi.fn(async (entidade: unknown) => {
      if (entidade === Profissional) {
        return [
          { id: 'p1', usuario: { nome: 'Mariana', sobrenome: 'Costa' } },
          { id: 'p2', usuario: { nome: 'João', sobrenome: 'Lima' } },
        ];
      }
      if (entidade === DisponibilidadeProfissional) {
        // 9h às 17h de segunda a sexta = 8h × 5 dias = 2400 min na semana.
        return [1, 2, 3, 4, 5].map((diaSemana) => ({ diaSemana, horaInicio: '09:00', horaFim: '17:00' }));
      }
      return [];
    }),
    createQueryBuilder: vi.fn(() => qb),
  };
  const avaliacoes = [
    { profissionalId: 'p1', nota: 5, createdAt: new Date(2030, 9, 15) },
    { profissionalId: 'p1', nota: 4, createdAt: new Date(2030, 9, 16) },
    { profissionalId: 'p2', nota: 3, createdAt: new Date(2030, 9, 8) },
  ];
  const avaliacaoModel = {
    find: vi.fn(() => ({ lean: () => ({ exec: async () => avaliacoes }) })),
  };
  const service = new EstatisticasService(
    { manager } as unknown as DataSource,
    avaliacaoModel as unknown as Model<AvaliacaoDocument>,
  );
  return { service, qb };
}

describe('EstatisticasService.doEstabelecimento', () => {
  it('soma totais do período e compara com o anterior', async () => {
    const { service } = montar();

    const estatisticas = await service.doEstabelecimento('gestor', DE, ATE);

    expect(estatisticas.periodo).toEqual({ de: DE, ate: ATE, dias: 7 });
    expect(estatisticas.totais).toMatchObject({
      agendamentos: 4,
      concluidos: 2,
      faturamento: 8000,
      faturamentoPrevisto: 5000,
      ticketMedio: 4000,
      cancelamentos: 1,
      naoComparecimentos: 1,
      taxaCancelamento: 0.2,
      notaMedia: 4.5,
      totalAvaliacoes: 2,
      clientesNovos: 1,
      clientesRecorrentes: 1,
    });
    expect(estatisticas.anterior).toMatchObject({ concluidos: 1, faturamento: 5000, notaMedia: 3 });
  });

  it('monta a série diária com todos os dias do período', async () => {
    const { service } = montar();

    const { serie } = await service.doEstabelecimento('gestor', DE, ATE);

    expect(serie).toHaveLength(7);
    expect(serie[0]).toEqual({ data: '2030-10-14', agendamentos: 2, concluidos: 2, faturamento: 8000 });
    expect(serie[2]).toEqual({ data: '2030-10-16', agendamentos: 0, concluidos: 0, faturamento: 0 });
  });

  it('ranqueia serviços e profissionais e calcula o mapa de calor', async () => {
    const { service } = montar();

    const estatisticas = await service.doEstabelecimento('gestor', DE, ATE);

    expect(estatisticas.topServicos[0]).toEqual({ id: 's-corte', nome: 'Corte', quantidade: 3, faturamento: 5000 });
    expect(estatisticas.profissionais.map((item) => [item.nome, item.atendimentos, item.faturamento, item.notaMedia])).toEqual([
      ['Mariana Costa', 1, 5000, 4.5],
      ['João Lima', 1, 3000, null],
    ]);
    expect(estatisticas.mapaCalor).toContainEqual({ diaSemana: 1, hora: 10, quantidade: 2 });
    expect(estatisticas.status).toEqual({ pendentes: 1, concluidos: 2, cancelados: 1, naoCompareceu: 1 });
  });

  it('avisa quando o gestor ainda não tem estabelecimento', async () => {
    const { service } = montar({ temEstabelecimento: false });

    await expect(service.doEstabelecimento('gestor')).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('EstatisticasService.doProfissional', () => {
  it('calcula atendimentos, nota e ocupação sobre a disponibilidade semanal', async () => {
    const { service } = montar();

    const estatisticas = await service.doProfissional('usuario-profissional', DE, ATE);

    // Ocupação: 4 agendamentos não cancelados de 1h = 240 min sobre 2400 min disponíveis.
    expect(estatisticas).toMatchObject({ atendimentos: 2, agendamentos: 4, faturamento: 8000, ocupacao: 0.1 });
    expect(estatisticas.anterior).toMatchObject({ atendimentos: 1, faturamento: 5000 });
  });
});
