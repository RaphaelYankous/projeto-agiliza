import { vi } from 'vitest';
import { Cliente } from '../../src/clientes/entities/cliente.entity.js';
import { Profissional } from '../../src/profissionais/entities/profissional.entity.js';
import { Estabelecimento } from '../../src/estabelecimentos/entities/estabelecimento.entity.js';
import { Servico } from '../../src/servicos/entities/servico.entity.js';
import {
  Agendamento,
  StatusAgendamento,
} from '../../src/agendamentos/entities/agendamento.entity.js';
import { DisponibilidadeProfissional } from '../../src/agenda/entities/disponibilidade-profissional.entity.js';
import { BloqueioAgenda } from '../../src/agenda/entities/bloqueio-agenda.entity.js';
import { cliente, profissional, estabelecimento, ID, ESTABELECIMENTO_ID } from './fixtures.js';

export const INICIO = '2030-10-21T10:00:00';
export const AGORA = new Date('2030-10-20T08:00:00');
export const dadosAgendamento = { profissionalId: ID, servicoId: ID, dataHoraInicio: INICIO };

export function agendamentosMock() {
  const registros = new Map<Function, object | null>([
    [Cliente, cliente()],
    [Profissional, profissional()],
    [Estabelecimento, estabelecimento()],
    [
      Servico,
      Object.assign(new Servico(), {
        id: ID,
        nome: 'Corte',
        estabelecimentoId: ESTABELECIMENTO_ID,
        duracao: 40,
      }),
    ],
    [
      Agendamento,
      Object.assign(new Agendamento(), {
        id: ID,
        clienteId: ID,
        profissionalId: ID,
        servicoId: ID,
        status: StatusAgendamento.PENDENTE,
        dataHoraInicio: new Date(INICIO),
        dataHoraFim: new Date('2030-10-21T10:40:00'),
      }),
    ],
  ]);
  const disponibilidades = [
    Object.assign(new DisponibilidadeProfissional(), { horaInicio: '09:00', horaFim: '18:00' }),
  ];
  const bloqueios: BloqueioAgenda[] = [];
  const manager = {
    findOne: vi.fn(async (entidade: Function, _opcoes: object) => registros.get(entidade) ?? null),
    findOneOrFail: vi.fn(async (entidade: Function, _opcoes: object) => {
      const registro = registros.get(entidade);
      if (!registro) throw new Error('Registro vinculado ausente');
      return registro;
    }),
    find: vi.fn(async (entidade: Function, _opcoes: object) => {
      if (entidade === DisponibilidadeProfissional) return disponibilidades;
      if (entidade === BloqueioAgenda) return bloqueios;
      return [];
    }),
    exists: vi.fn(async (_entidade: Function, _opcoes: object) => false),
    create: vi.fn((_entidade: Function, dados: object) => Object.assign(new Agendamento(), dados)),
    save: vi.fn(async (dados: object) => Object.assign(dados, { id: ID })),
  };
  const runner = {
    manager,
    connect: vi.fn(),
    startTransaction: vi.fn(),
    commitTransaction: vi.fn(),
    rollbackTransaction: vi.fn(),
    release: vi.fn(),
  };
  const dataSource = { createQueryRunner: vi.fn(() => runner), manager };
  const email = {
    enviarAgendamentoCriado: vi.fn(async () => true),
    enviarAgendamentoCancelado: vi.fn(async () => true),
  };
  return { registros, disponibilidades, bloqueios, manager, runner, dataSource, email };
}
