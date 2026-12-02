import 'reflect-metadata';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { IsNull, LessThan, Not } from 'typeorm';
import type { DataSource } from 'typeorm';
import { BloqueioAgenda } from '../agenda/entities/bloqueio-agenda.entity.js';
import { DisponibilidadeProfissional } from '../agenda/entities/disponibilidade-profissional.entity.js';
import type { AvaliacoesClienteService } from '../avaliacoes/avaliacoes-cliente.service.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { EmailService } from '../email/email.service.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { FidelidadeService } from '../fidelidade/fidelidade.service.js';
import { Profissional } from '../profissionais/entities/profissional.entity.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { NotificacoesService } from '../notificacoes/notificacoes.service.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import { AgendamentosService } from './agendamentos.service.js';
import { Agendamento, StatusAgendamento } from './entities/agendamento.entity.js';

// Datas sem fuso ("2030-10-21T10:00:00") são lidas no horário local, então o teste
// funciona em qualquer máquina.
const AGORA = new Date('2030-10-20T08:00:00');

const cliente = { id: 'cliente-1', usuarioId: 'usuario-1' };
const profissional = { id: 'prof-1', usuarioId: 'usuario-prof-1', estabelecimentoId: 'estab-1' };
const servico = { id: 'serv-1', estabelecimentoId: 'estab-1', duracao: 40 };
const estabelecimento = {
  id: 'estab-1',
  gestorId: 'usuario-gestor-1',
  telefone: '31999990000',
  email: 'contato@barbearia.com',
  horarioAbertura: '09:00:00',
  horarioFechamento: '18:00:00',
};

const usuarioCliente = { email: 'ana@email.com', nome: 'Ana' };
const usuarioProfissional = { nome: 'Carlos' };

const disponibilidadePadrao = { horaInicio: '09:00:00', horaFim: '18:00:00' };

function montarServico(
  opcoes: {
    servico?: unknown;
    horarioOcupado?: boolean;
    disponibilidades?: { horaInicio: string; horaFim: string }[];
    bloqueios?: { horaInicio: string | null; horaFim: string | null }[];
    servicosDoProfissional?: { id: string }[];
  } = {},
) {
  const manager = {
    find: vi.fn(async (entidade: unknown) => {
      if (entidade === DisponibilidadeProfissional) {
        return opcoes.disponibilidades ?? [disponibilidadePadrao];
      }
      if (entidade === BloqueioAgenda) return opcoes.bloqueios ?? [];
      return [];
    }),
    findOne: vi.fn(async (entidade: unknown) => {
      if (entidade === Cliente) return cliente;
      if (entidade === Profissional) {
        return { ...profissional, servicos: opcoes.servicosDoProfissional };
      }
      if (entidade === Servico) return 'servico' in opcoes ? opcoes.servico : servico;
      return null;
    }),
    findOneOrFail: vi.fn(async () => estabelecimento),
    exists: vi.fn(async () => opcoes.horarioOcupado ?? false),
    create: vi.fn((_entidade: unknown, dados: object) => ({ ...dados })),
    save: vi.fn(async (dados: object) => ({ id: 'agend-1', ...dados })),
  };
  const queryRunner = {
    connect: vi.fn(),
    startTransaction: vi.fn(),
    commitTransaction: vi.fn(),
    rollbackTransaction: vi.fn(),
    release: vi.fn(),
    manager,
  };
  const managerEmail = montarManagerEmail();
  const dataSource = {
    createQueryRunner: () => queryRunner,
    manager: managerEmail,
  } as unknown as DataSource;
  const enviarAgendamentoCriado = vi.fn(async () => true);
  const emailService = { enviarAgendamentoCriado } as unknown as EmailService;
  const { criarParaAgendamento, notificacoesService } = montarNotificacoes();

  return {
    service: new AgendamentosService(
      dataSource,
      emailService,
      {} as FidelidadeService,
      notificacoesService,
      montarAvaliacoes().avaliacoesClienteService,
    ),
    manager,
    queryRunner,
    managerEmail,
    enviarAgendamentoCriado,
    criarParaAgendamento,
  };
}

// Manager usado depois do commit para montar os dados do e-mail.
function montarManagerEmail() {
  return {
    findOneOrFail: vi.fn(async (entidade: unknown) => {
      if (entidade === Cliente) return { ...cliente, usuario: usuarioCliente };
      if (entidade === Profissional) return { ...profissional, usuario: usuarioProfissional };
      if (entidade === Servico) return { ...servico, nome: 'Corte masculino' };
      if (entidade === Estabelecimento) return { ...estabelecimento, nome: 'Barbearia Central' };
      throw new Error('entidade inesperada');
    }),
  };
}

function montarNotificacoes() {
  const criarParaAgendamento = vi.fn(async () => undefined);
  return {
    criarParaAgendamento,
    notificacoesService: { criarParaAgendamento } as unknown as NotificacoesService,
  };
}

function montarAvaliacoes() {
  const removerPorAgendamento = vi.fn(async () => undefined);
  return {
    removerPorAgendamento,
    avaliacoesClienteService: { removerPorAgendamento } as unknown as AvaliacoesClienteService,
  };
}

function dto(dataHoraInicio: string) {
  return { profissionalId: 'prof-1', servicoId: 'serv-1', dataHoraInicio };
}

describe('AgendamentosService.cancel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(AGORA);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function montarCancelamento(
    opcoes: {
      agendamento?: object | null;
      cliente?: object | null;
      profissional?: object | null;
      estabelecimento?: object | null;
    } = {},
  ) {
    const agendamento =
      'agendamento' in opcoes
        ? opcoes.agendamento
        : {
            id: 'agend-1',
            clienteId: 'cliente-1',
            profissionalId: 'prof-1',
            servicoId: 'serv-1',
            dataHoraInicio: new Date('2030-10-21T10:00:00'),
            status: StatusAgendamento.PENDENTE,
          };
    const manager = {
      findOne: vi.fn(async (entidade: unknown) => {
        if (entidade === Agendamento) return agendamento;
        if (entidade === Cliente) return 'cliente' in opcoes ? opcoes.cliente : cliente;
        if (entidade === Profissional)
          return 'profissional' in opcoes ? opcoes.profissional : profissional;
        if (entidade === Estabelecimento)
          return 'estabelecimento' in opcoes ? opcoes.estabelecimento : estabelecimento;
        return null;
      }),
      save: vi.fn(async (dados: object) => dados),
    };
    const queryRunner = {
      connect: vi.fn(),
      startTransaction: vi.fn(),
      commitTransaction: vi.fn(),
      rollbackTransaction: vi.fn(),
      release: vi.fn(),
      manager,
    };
    const managerEmail = montarManagerEmail();
    const dataSource = {
      createQueryRunner: () => queryRunner,
      manager: managerEmail,
    } as unknown as DataSource;
    const enviarAgendamentoCancelado = vi.fn(async () => true);
    const enviarAgendamentoCanceladoPeloEstabelecimento = vi.fn(async () => true);
    const emailService = {
      enviarAgendamentoCancelado,
      enviarAgendamentoCanceladoPeloEstabelecimento,
    } as unknown as EmailService;
    const { criarParaAgendamento, notificacoesService } = montarNotificacoes();
    const { avaliacoesClienteService } = montarAvaliacoes();

    return {
      service: new AgendamentosService(
        dataSource,
        emailService,
        {} as FidelidadeService,
        notificacoesService,
        avaliacoesClienteService,
      ),
      manager,
      queryRunner,
      managerEmail,
      enviarAgendamentoCancelado,
      enviarAgendamentoCanceladoPeloEstabelecimento,
      criarParaAgendamento,
    };
  }

  function agendamentoCom(
    clienteId: string,
    status: StatusAgendamento,
    dataHoraInicio = new Date('2030-10-21T10:00:00'),
  ) {
    return {
      id: 'agend-1',
      clienteId,
      profissionalId: 'prof-1',
      servicoId: 'serv-1',
      status,
      dataHoraInicio,
    };
  }

  it('marca o agendamento como cancelado sem apagá-lo', async () => {
    const { service, manager, queryRunner } = montarCancelamento();

    await service.cancel('usuario-1', Role.CLIENTE, 'agend-1');

    expect(manager.save).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'agend-1', status: StatusAgendamento.CANCELADO }),
    );
    expect(queryRunner.commitTransaction).toHaveBeenCalled();
    expect(queryRunner.release).toHaveBeenCalled();
  });

  it('usa READ COMMITTED e trava o agendamento antes de qualquer outra leitura', async () => {
    const { service, manager, queryRunner } = montarCancelamento();

    await service.cancel('usuario-1', Role.CLIENTE, 'agend-1');

    expect(queryRunner.startTransaction).toHaveBeenCalledWith('READ COMMITTED');
    const [primeiraEntidade, primeiroFiltro] = manager.findOne.mock.calls[0] as unknown as [
      unknown,
      { lock: { mode: string } },
    ];
    expect(primeiraEntidade).toBe(Agendamento);
    expect(primeiroFiltro.lock.mode).toBe('pessimistic_write');
  });

  it('envia o e-mail de cancelamento ao cliente depois do commit quando cancelado pelo cliente', async () => {
    const {
      service,
      queryRunner,
      enviarAgendamentoCancelado,
      enviarAgendamentoCanceladoPeloEstabelecimento,
    } = montarCancelamento();

    await service.cancel('usuario-1', Role.CLIENTE, 'agend-1');

    expect(enviarAgendamentoCancelado).toHaveBeenCalledWith({
      destinatarioEmail: 'ana@email.com',
      destinatarioNome: 'Ana',
      servicoNome: 'Corte masculino',
      profissionalNome: 'Carlos',
      estabelecimentoNome: 'Barbearia Central',
      dataHoraInicio: new Date('2030-10-21T10:00:00'),
    });
    expect(enviarAgendamentoCanceladoPeloEstabelecimento).not.toHaveBeenCalled();
    expect(queryRunner.commitTransaction.mock.invocationCallOrder[0]).toBeLessThan(
      enviarAgendamentoCancelado.mock.invocationCallOrder[0],
    );
  });

  it.each([
    ['profissional', 'usuario-prof-1', Role.PROFISSIONAL],
    ['gestor', 'usuario-gestor-1', Role.GESTOR],
  ])(
    'permite cancelamento pelo %s vinculado, envia o e-mail do estabelecimento e registra notificação',
    async (_nome, usuarioId, role) => {
      const {
        service,
        manager,
        queryRunner,
        enviarAgendamentoCancelado,
        enviarAgendamentoCanceladoPeloEstabelecimento,
        criarParaAgendamento,
      } = montarCancelamento();

      await service.cancel(usuarioId, role, 'agend-1');

      expect(manager.save).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'agend-1', status: StatusAgendamento.CANCELADO }),
      );
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
      expect(enviarAgendamentoCancelado).not.toHaveBeenCalled();
      expect(enviarAgendamentoCanceladoPeloEstabelecimento).toHaveBeenCalledWith({
        destinatarioEmail: 'ana@email.com',
        destinatarioNome: 'Ana',
        servicoNome: 'Corte masculino',
        profissionalNome: 'Carlos',
        estabelecimentoNome: 'Barbearia Central',
        estabelecimentoTelefone: '31999990000',
        estabelecimentoEmail: 'contato@barbearia.com',
        dataHoraInicio: new Date('2030-10-21T10:00:00'),
      });
      expect(criarParaAgendamento).toHaveBeenCalledWith('agend-1', 'agendamento_cancelado');
    },
  );

  it('retorna 403 quando outro profissional tenta cancelar', async () => {
    const { service, manager } = montarCancelamento();

    await expect(service.cancel('outro-prof', Role.PROFISSIONAL, 'agend-1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('retorna 403 quando outro gestor tenta cancelar', async () => {
    const { service, manager } = montarCancelamento();

    await expect(service.cancel('outro-gestor', Role.GESTOR, 'agend-1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('conclui o cancelamento mesmo se montar o e-mail falhar', async () => {
    const { service, managerEmail, queryRunner, enviarAgendamentoCancelado } = montarCancelamento();
    managerEmail.findOneOrFail.mockRejectedValue(new Error('banco fora do ar'));

    await expect(service.cancel('usuario-1', Role.CLIENTE, 'agend-1')).resolves.toBeUndefined();

    expect(queryRunner.commitTransaction).toHaveBeenCalled();
    expect(enviarAgendamentoCancelado).not.toHaveBeenCalled();
  });

  it('conclui o cancelamento mesmo se registrar a notificação falhar', async () => {
    const { service, queryRunner, criarParaAgendamento } = montarCancelamento();
    criarParaAgendamento.mockRejectedValue(new Error('banco fora do ar'));

    await expect(service.cancel('usuario-1', Role.CLIENTE, 'agend-1')).resolves.toBeUndefined();

    expect(queryRunner.commitTransaction).toHaveBeenCalled();
    expect(criarParaAgendamento).toHaveBeenCalledWith('agend-1', 'agendamento_cancelado');
  });

  it('não envia e-mail quando o cancelamento é recusado', async () => {
    const { service, enviarAgendamentoCancelado } = montarCancelamento({
      agendamento: agendamentoCom('cliente-1', StatusAgendamento.CANCELADO),
    });

    await expect(service.cancel('usuario-1', Role.CLIENTE, 'agend-1')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(enviarAgendamentoCancelado).not.toHaveBeenCalled();
  });

  it('retorna 404 quando o agendamento não existe', async () => {
    const { service, queryRunner } = montarCancelamento({ agendamento: null });

    await expect(service.cancel('usuario-1', Role.CLIENTE, 'nao-existe')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
    expect(queryRunner.release).toHaveBeenCalled();
  });

  it('retorna 404 quando o usuário logado não tem cadastro de cliente', async () => {
    const { service, manager } = montarCancelamento({ cliente: null });

    await expect(service.cancel('usuario-1', Role.CLIENTE, 'agend-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('retorna 403 quando o agendamento é de outro cliente', async () => {
    const { service, manager } = montarCancelamento({
      agendamento: agendamentoCom('outro-cliente', StatusAgendamento.PENDENTE),
    });

    await expect(service.cancel('usuario-1', Role.CLIENTE, 'agend-1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(manager.save).not.toHaveBeenCalled();
  });

  it.each([
    StatusAgendamento.CANCELADO,
    StatusAgendamento.CONCLUIDO,
    StatusAgendamento.NAO_COMPARECEU,
  ])('retorna 409 quando o agendamento está com status %s', async (status) => {
    const { service, manager } = montarCancelamento({
      agendamento: agendamentoCom('cliente-1', status),
    });

    await expect(service.cancel('usuario-1', Role.CLIENTE, 'agend-1')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(manager.save).not.toHaveBeenCalled();
  });

  it.each([
    ['no instante exato do início', AGORA],
    ['depois do início', new Date('2030-10-20T07:30:00')],
  ])('retorna 409 com mensagem específica quando o atendimento já começou (%s)', async (_cenario, dataHoraInicio) => {
    const { service, manager, enviarAgendamentoCancelado } = montarCancelamento({
      agendamento: agendamentoCom('cliente-1', StatusAgendamento.PENDENTE, dataHoraInicio),
    });

    await expect(service.cancel('usuario-1', Role.CLIENTE, 'agend-1')).rejects.toThrow(
      'Não é possível cancelar um atendimento que já começou.',
    );
    expect(manager.save).not.toHaveBeenCalled();
    expect(enviarAgendamentoCancelado).not.toHaveBeenCalled();
  });
});

describe('AgendamentosService.marcarNaoCompareceu', () => {
  const INICIO_BRASILIA = new Date('2030-10-21T10:00:00-03:00');

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2030-10-21T11:00:00-03:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function montarNaoCompareceu(
    opcoes: {
      agendamento?: object | null;
      profissional?: object | null;
      estabelecimento?: object | null;
    } = {},
  ) {
    const agendamento =
      'agendamento' in opcoes
        ? opcoes.agendamento
        : {
            id: 'agend-1',
            clienteId: 'cliente-1',
            profissionalId: 'prof-1',
            servicoId: 'serv-1',
            dataHoraInicio: INICIO_BRASILIA,
            status: StatusAgendamento.PENDENTE,
          };
    const manager = {
      findOne: vi.fn(async (entidade: unknown) => {
        if (entidade === Agendamento) return agendamento;
        if (entidade === Profissional)
          return 'profissional' in opcoes ? opcoes.profissional : profissional;
        if (entidade === Estabelecimento)
          return 'estabelecimento' in opcoes ? opcoes.estabelecimento : estabelecimento;
        return null;
      }),
      save: vi.fn(async (dados: object) => dados),
    };
    const queryRunner = {
      connect: vi.fn(),
      startTransaction: vi.fn(),
      commitTransaction: vi.fn(),
      rollbackTransaction: vi.fn(),
      release: vi.fn(),
      manager,
    };
    const dataSource = {
      createQueryRunner: () => queryRunner,
      manager: montarManagerEmail(),
    } as unknown as DataSource;
    const emailService = {
      enviarAgendamentoCancelado: vi.fn(async () => true),
      enviarAgendamentoCanceladoPeloEstabelecimento: vi.fn(async () => true),
    } as unknown as EmailService;
    const { criarParaAgendamento, notificacoesService } = montarNotificacoes();
    const { removerPorAgendamento, avaliacoesClienteService } = montarAvaliacoes();

    return {
      service: new AgendamentosService(
        dataSource,
        emailService,
        {} as FidelidadeService,
        notificacoesService,
        avaliacoesClienteService,
      ),
      manager,
      queryRunner,
      emailService,
      criarParaAgendamento,
      removerPorAgendamento,
    };
  }

  it.each([
    ['profissional', 'usuario-prof-1', Role.PROFISSIONAL, StatusAgendamento.PENDENTE],
    ['gestor', 'usuario-gestor-1', Role.GESTOR, StatusAgendamento.CONCLUIDO],
  ])(
    'marca NAO_COMPARECEU pelo %s (status %s), apaga avaliação após o commit e não avisa o cliente',
    async (_nome, usuarioId, role, statusInicial) => {
      const {
        service,
        manager,
        queryRunner,
        emailService,
        criarParaAgendamento,
        removerPorAgendamento,
      } = montarNaoCompareceu({
        agendamento: {
          id: 'agend-1',
          clienteId: 'cliente-1',
          profissionalId: 'prof-1',
          servicoId: 'serv-1',
          dataHoraInicio: INICIO_BRASILIA,
          status: statusInicial,
        },
      });

      await service.marcarNaoCompareceu(usuarioId, role, 'agend-1');

      expect(queryRunner.startTransaction).toHaveBeenCalledWith('READ COMMITTED');
      const [primeiraEntidade, primeiroFiltro] = manager.findOne.mock.calls[0] as unknown as [
        unknown,
        { lock: { mode: string } },
      ];
      expect(primeiraEntidade).toBe(Agendamento);
      expect(primeiroFiltro.lock.mode).toBe('pessimistic_write');
      expect(manager.save).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'agend-1', status: StatusAgendamento.NAO_COMPARECEU }),
      );
      expect(queryRunner.commitTransaction.mock.invocationCallOrder[0]).toBeLessThan(
        removerPorAgendamento.mock.invocationCallOrder[0],
      );
      expect(removerPorAgendamento).toHaveBeenCalledWith('agend-1');
      expect(emailService.enviarAgendamentoCancelado).not.toHaveBeenCalled();
      expect(emailService.enviarAgendamentoCanceladoPeloEstabelecimento).not.toHaveBeenCalled();
      expect(criarParaAgendamento).not.toHaveBeenCalled();
    },
  );

  it('mantém NAO_COMPARECEU e registra no log quando a exclusão no MongoDB falha', async () => {
    const loggerError = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const { service, queryRunner, removerPorAgendamento } = montarNaoCompareceu();
    removerPorAgendamento.mockRejectedValueOnce(new Error('Mongo fora do ar'));

    await expect(
      service.marcarNaoCompareceu('usuario-prof-1', Role.PROFISSIONAL, 'agend-1'),
    ).resolves.toBeUndefined();

    expect(queryRunner.commitTransaction).toHaveBeenCalled();
    expect(loggerError).toHaveBeenCalledWith(expect.stringContaining('Mongo fora do ar'));
  });

  it('permite no instante exato do início e às 23:59:59 de Brasília do mesmo dia', async () => {
    vi.setSystemTime(new Date('2030-10-21T10:00:00-03:00'));
    await expect(
      montarNaoCompareceu().service.marcarNaoCompareceu('usuario-prof-1', Role.PROFISSIONAL, 'agend-1'),
    ).resolves.toBeUndefined();

    vi.setSystemTime(new Date('2030-10-21T23:59:59-03:00'));
    await expect(
      montarNaoCompareceu().service.marcarNaoCompareceu('usuario-prof-1', Role.PROFISSIONAL, 'agend-1'),
    ).resolves.toBeUndefined();
  });

  it.each([
    ['antes do início', new Date('2030-10-21T09:59:59-03:00')],
    ['à meia-noite do dia seguinte em Brasília', new Date('2030-10-22T00:00:00-03:00')],
  ])('retorna 409 fora do prazo (%s) sem apagar avaliação', async (_cenario, instante) => {
    vi.setSystemTime(instante);
    const { service, manager, removerPorAgendamento } = montarNaoCompareceu();

    await expect(
      service.marcarNaoCompareceu('usuario-prof-1', Role.PROFISSIONAL, 'agend-1'),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(manager.save).not.toHaveBeenCalled();
    expect(removerPorAgendamento).not.toHaveBeenCalled();
  });

  it.each([StatusAgendamento.CANCELADO, StatusAgendamento.NAO_COMPARECEU])(
    'retorna 409 quando o status é %s',
    async (status) => {
      const { service, manager, removerPorAgendamento } = montarNaoCompareceu({
        agendamento: {
          id: 'agend-1',
          clienteId: 'cliente-1',
          profissionalId: 'prof-1',
          servicoId: 'serv-1',
          dataHoraInicio: INICIO_BRASILIA,
          status,
        },
      });

      await expect(
        service.marcarNaoCompareceu('usuario-prof-1', Role.PROFISSIONAL, 'agend-1'),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(manager.save).not.toHaveBeenCalled();
      expect(removerPorAgendamento).not.toHaveBeenCalled();
    },
  );

  it('retorna 403 para cliente, profissional sem vínculo ou gestor de outro estabelecimento', async () => {
    await expect(
      montarNaoCompareceu().service.marcarNaoCompareceu('usuario-1', Role.CLIENTE, 'agend-1'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      montarNaoCompareceu().service.marcarNaoCompareceu('outro-prof', Role.PROFISSIONAL, 'agend-1'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      montarNaoCompareceu().service.marcarNaoCompareceu('outro-gestor', Role.GESTOR, 'agend-1'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('retorna 404 quando o agendamento não existe', async () => {
    const { service, queryRunner } = montarNaoCompareceu({ agendamento: null });

    await expect(
      service.marcarNaoCompareceu('usuario-prof-1', Role.PROFISSIONAL, 'nao-existe'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
  });
});

describe('AgendamentosService.create', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(AGORA);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('cria o agendamento pendente e calcula o fim pela duração do serviço', async () => {
    const { service, manager, queryRunner } = montarServico();

    const resultado = await service.create('usuario-1', dto('2030-10-21T10:00:00'));

    expect(manager.create).toHaveBeenCalledWith(Agendamento, {
      clienteId: 'cliente-1',
      profissionalId: 'prof-1',
      servicoId: 'serv-1',
      status: StatusAgendamento.PENDENTE,
      dataHoraInicio: new Date('2030-10-21T10:00:00'),
      dataHoraFim: new Date('2030-10-21T10:40:00'),
    });
    expect(resultado.id).toBe('agend-1');
    expect(queryRunner.commitTransaction).toHaveBeenCalled();
    expect(queryRunner.release).toHaveBeenCalled();
  });

  it('envia o e-mail de agendamento criado ao cliente depois do commit', async () => {
    const { service, queryRunner, enviarAgendamentoCriado } = montarServico();

    await service.create('usuario-1', dto('2030-10-21T10:00:00'));

    expect(enviarAgendamentoCriado).toHaveBeenCalledWith({
      destinatarioEmail: 'ana@email.com',
      destinatarioNome: 'Ana',
      servicoNome: 'Corte masculino',
      profissionalNome: 'Carlos',
      estabelecimentoNome: 'Barbearia Central',
      dataHoraInicio: new Date('2030-10-21T10:00:00'),
    });
    expect(queryRunner.commitTransaction.mock.invocationCallOrder[0]).toBeLessThan(
      enviarAgendamentoCriado.mock.invocationCallOrder[0],
    );
  });

  it('devolve o agendamento mesmo se montar o e-mail falhar', async () => {
    const { service, managerEmail, enviarAgendamentoCriado } = montarServico();
    managerEmail.findOneOrFail.mockRejectedValue(new Error('banco fora do ar'));

    const resultado = await service.create('usuario-1', dto('2030-10-21T10:00:00'));

    expect(resultado.id).toBe('agend-1');
    expect(enviarAgendamentoCriado).not.toHaveBeenCalled();
  });

  it('não envia e-mail quando o horário está ocupado', async () => {
    const { service, enviarAgendamentoCriado } = montarServico({ horarioOcupado: true });

    await expect(service.create('usuario-1', dto('2030-10-21T10:00:00'))).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(enviarAgendamentoCriado).not.toHaveBeenCalled();
  });

  it('usa READ COMMITTED e trava o profissional antes de qualquer outra leitura', async () => {
    const { service, manager, queryRunner } = montarServico();

    await service.create('usuario-1', dto('2030-10-21T10:00:00'));

    expect(queryRunner.startTransaction).toHaveBeenCalledWith('READ COMMITTED');
    const [primeiraEntidade, primeiroFiltro] = manager.findOne.mock.calls[0] as unknown as [
      unknown,
      { lock: { mode: string } },
    ];
    expect(primeiraEntidade).toBe(Profissional);
    expect(primeiroFiltro.lock.mode).toBe('pessimistic_write');
  });

  it('aceita o serviço quando ele está entre os que o profissional realiza', async () => {
    const { service, manager } = montarServico({
      servicosDoProfissional: [{ id: 'serv-1' }, { id: 'serv-2' }],
    });

    await expect(service.create('usuario-1', dto('2030-10-21T10:00:00'))).resolves.toMatchObject({
      id: 'agend-1',
    });
    expect(manager.save).toHaveBeenCalled();
  });

  it('retorna 400 quando o profissional não realiza o serviço, sem gravar', async () => {
    const { service, manager, queryRunner } = montarServico({
      servicosDoProfissional: [{ id: 'serv-2' }],
    });

    await expect(service.create('usuario-1', dto('2030-10-21T10:00:00'))).rejects.toThrow(
      'Este profissional não realiza o serviço escolhido.',
    );
    expect(manager.save).not.toHaveBeenCalled();
    expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
  });

  it('retorna 409 quando o horário já está ocupado e desfaz a transação', async () => {
    const { service, manager, queryRunner } = montarServico({ horarioOcupado: true });

    await expect(service.create('usuario-1', dto('2030-10-21T10:00:00'))).rejects.toBeInstanceOf(
      ConflictException,
    );

    expect(manager.save).not.toHaveBeenCalled();
    expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
    expect(queryRunner.release).toHaveBeenCalled();
  });

  it('ignora agendamentos cancelados ao procurar conflito', async () => {
    const { service, manager } = montarServico();

    await service.create('usuario-1', dto('2030-10-21T10:00:00'));

    const [, opcoes] = manager.exists.mock.calls[0] as unknown as [unknown, { where: object }];
    expect(opcoes.where).toMatchObject({
      profissionalId: 'prof-1',
      status: Not(StatusAgendamento.CANCELADO),
    });
  });

  it('retorna 400 quando começa antes da abertura', async () => {
    const { service } = montarServico();

    await expect(service.create('usuario-1', dto('2030-10-21T08:30:00'))).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('retorna 400 quando a duração não cabe antes do fechamento', async () => {
    const { service } = montarServico();

    // 17:30 + 40 min = 18:10, depois do fechamento às 18:00
    await expect(service.create('usuario-1', dto('2030-10-21T17:30:00'))).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('aceita terminar exatamente no fechamento', async () => {
    const { service } = montarServico({ servico: { ...servico, duracao: 30 } });

    await expect(service.create('usuario-1', dto('2030-10-21T17:30:00'))).resolves.toBeDefined();
  });

  it.each(['2030-10-21T10:15:00', '2030-10-21T10:00:30'])(
    'recusa início %s fora de hora cheia ou meia hora sem abrir transação',
    async (inicio) => {
      const { service, queryRunner, manager } = montarServico();

      await expect(service.create('usuario-1', dto(inicio))).rejects.toThrow(
        'O horário precisa começar em hora cheia ou meia hora.',
      );
      expect(queryRunner.connect).not.toHaveBeenCalled();
      expect(manager.save).not.toHaveBeenCalled();
    },
  );

  it('registra a notificação de agendamento criado depois do commit', async () => {
    const { service, queryRunner, criarParaAgendamento } = montarServico();

    await service.create('usuario-1', dto('2030-10-21T10:00:00'));

    expect(criarParaAgendamento).toHaveBeenCalledWith('agend-1', 'agendamento_criado');
    expect(queryRunner.commitTransaction.mock.invocationCallOrder[0]).toBeLessThan(
      criarParaAgendamento.mock.invocationCallOrder[0],
    );
  });

  it('devolve o agendamento mesmo se registrar a notificação falhar', async () => {
    const { service, queryRunner, criarParaAgendamento } = montarServico();
    criarParaAgendamento.mockRejectedValue(new Error('banco fora do ar'));

    const resultado = await service.create('usuario-1', dto('2030-10-21T10:00:00'));

    expect(resultado.id).toBe('agend-1');
    expect(queryRunner.commitTransaction).toHaveBeenCalled();
  });

  it('consulta a disponibilidade do dia da semana e os bloqueios do dia', async () => {
    const { service, manager } = montarServico();

    await service.create('usuario-1', dto('2030-10-21T10:00:00'));

    const [, filtroDisp] = manager.find.mock.calls[0] as unknown as [unknown, { where: object }];
    // 2030-10-21 cai numa segunda-feira (1)
    expect(filtroDisp.where).toEqual({ profissionalId: 'prof-1', diaSemana: 1, ativo: true });
    const [, filtroBloq] = manager.find.mock.calls[1] as unknown as [unknown, { where: object }];
    expect(filtroBloq.where).toEqual({ profissionalId: 'prof-1', data: '2030-10-21' });
  });

  it('retorna 400 quando o profissional não tem disponibilidade no dia', async () => {
    const { service, manager } = montarServico({ disponibilidades: [] });

    await expect(service.create('usuario-1', dto('2030-10-21T10:00:00'))).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('retorna 400 quando o atendimento sai da janela de disponibilidade', async () => {
    const { service } = montarServico({
      disponibilidades: [{ horaInicio: '09:00:00', horaFim: '12:00:00' }],
    });

    // 11:30 + 40 min = 12:10, depois do fim da janela às 12:00
    await expect(service.create('usuario-1', dto('2030-10-21T11:30:00'))).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('aceita quando cabe numa das janelas de disponibilidade do dia', async () => {
    const { service } = montarServico({
      disponibilidades: [
        { horaInicio: '09:00:00', horaFim: '12:00:00' },
        { horaInicio: '14:00:00', horaFim: '18:00:00' },
      ],
    });

    await expect(service.create('usuario-1', dto('2030-10-21T14:00:00'))).resolves.toBeDefined();
  });

  it('retorna 400 quando o horário cai dentro de um bloqueio', async () => {
    const { service, manager } = montarServico({
      bloqueios: [{ horaInicio: '10:30:00', horaFim: '11:30:00' }],
    });

    // 10:00 + 40 min = 10:40, invade o bloqueio que começa às 10:30
    await expect(service.create('usuario-1', dto('2030-10-21T10:00:00'))).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('aceita terminar exatamente quando o bloqueio começa', async () => {
    const { service } = montarServico({
      bloqueios: [{ horaInicio: '10:40:00', horaFim: '11:30:00' }],
    });

    await expect(service.create('usuario-1', dto('2030-10-21T10:00:00'))).resolves.toBeDefined();
  });

  it('retorna 400 quando o bloqueio vale o dia inteiro (sem horário)', async () => {
    const { service } = montarServico({ bloqueios: [{ horaInicio: null, horaFim: null }] });

    await expect(service.create('usuario-1', dto('2030-10-21T10:00:00'))).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('retorna 400 quando a data está no passado', async () => {
    const { service, queryRunner } = montarServico();

    await expect(service.create('usuario-1', dto('2030-10-19T10:00:00'))).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(queryRunner.startTransaction).not.toHaveBeenCalled();
  });

  it('retorna 404 quando o serviço não existe', async () => {
    const { service, queryRunner } = montarServico({ servico: null });

    await expect(service.create('usuario-1', dto('2030-10-21T10:00:00'))).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
  });

  it('retorna 400 quando serviço e profissional são de estabelecimentos diferentes', async () => {
    const { service } = montarServico({
      servico: { ...servico, estabelecimentoId: 'outro-estab' },
    });

    await expect(service.create('usuario-1', dto('2030-10-21T10:00:00'))).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});

describe('AgendamentosService.concluirAgendamentosVencidos', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(AGORA);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('atualiza para CONCLUIDO apenas os agendamentos PENDENTE com dataHoraFim no passado, sem creditar pontos nem enviar e-mail', async () => {
    const update = vi.fn(async () => ({ affected: 2 }));
    const dataSource = {
      manager: { update },
    } as unknown as DataSource;
    const enviarAgendamentoConcluido = vi.fn();
    const creditarPontosNaTransacao = vi.fn();
    const service = new AgendamentosService(
      dataSource,
      { enviarAgendamentoConcluido } as unknown as EmailService,
      { creditarPontosNaTransacao } as unknown as FidelidadeService,
      montarNotificacoes().notificacoesService,
      montarAvaliacoes().avaliacoesClienteService,
    );

    await service.concluirAgendamentosVencidos();

    expect(update).toHaveBeenCalledWith(
      Agendamento,
      {
        status: StatusAgendamento.PENDENTE,
        dataHoraFim: LessThan(AGORA),
      },
      { status: StatusAgendamento.CONCLUIDO },
    );
    expect(creditarPontosNaTransacao).not.toHaveBeenCalled();
    expect(enviarAgendamentoConcluido).not.toHaveBeenCalled();
  });
});

describe('AgendamentosService.processarConcluidosDoFimDoDia', () => {
  const MEIA_NOITE_BRASILIA = new Date('2030-10-22T00:00:00-03:00');

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(MEIA_NOITE_BRASILIA);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function montarFimDoDia(opcoes: {
    pontos?: number;
    fidelidade?: boolean;
    saldoResultante?: number;
    status?: StatusAgendamento;
    pontosProcessadosEm?: Date | null;
    pendentesIds?: string[];
  } = {}) {
    const {
      pontos = 10,
      fidelidade = true,
      saldoResultante = 25,
      status = StatusAgendamento.CONCLUIDO,
      pontosProcessadosEm = null,
      pendentesIds = ['agend-1'],
    } = opcoes;

    const registros = new Map<string, Agendamento>(
      pendentesIds.map((id, indice) => [
        id,
        {
          id,
          clienteId: 'cliente-1',
          status,
          pontosProcessadosEm,
          dataHoraInicio: new Date(`2030-10-${20 - indice}T14:00:00-03:00`),
          dataHoraFim: new Date(`2030-10-${20 - indice}T14:40:00-03:00`),
          profissional: { estabelecimentoId: 'estab-1' },
          servico: { id: 'serv-1', nome: 'Corte masculino', pontoFidelidade: pontos },
        } as unknown as Agendamento,
      ]),
    );

    const managerTransacao = {
      findOne: vi.fn(async (entidade: unknown, filtro?: { where?: { id?: string } }) => {
        if (entidade === Agendamento) {
          return registros.get(filtro?.where?.id ?? 'agend-1') ?? null;
        }
        if (entidade === Estabelecimento) {
          return { id: 'estab-1', nome: 'Barbearia Central', fidelidade };
        }
        return null;
      }),
      save: vi.fn(async (_entidade: unknown, dados: object) => dados),
    };

    const queryRunner = {
      connect: vi.fn(),
      startTransaction: vi.fn(),
      commitTransaction: vi.fn(),
      rollbackTransaction: vi.fn(),
      release: vi.fn(),
      manager: managerTransacao,
    };

    const managerGeral = {
      update: vi.fn(async () => ({ affected: 0 })),
      find: vi.fn(async () => pendentesIds.map((id) => ({ id }))),
      findOneOrFail: vi.fn(async (entidade: unknown) => {
        if (entidade === Cliente) return { ...cliente, usuario: usuarioCliente };
        throw new Error('entidade inesperada');
      }),
    };

    const dataSource = {
      manager: managerGeral,
      createQueryRunner: vi.fn(() => queryRunner),
    } as unknown as DataSource;

    const enviarAgendamentoConcluido = vi.fn(async () => true);
    const emailService = { enviarAgendamentoConcluido } as unknown as EmailService;
    const fidelidadeService = {
      creditarPontosNaTransacao: vi.fn(async () => ({
        clienteId: 'cliente-1',
        estabelecimentoId: 'estab-1',
        pontos: saldoResultante,
      })),
    };

    return {
      registros,
      managerGeral,
      managerTransacao,
      queryRunner,
      enviarAgendamentoConcluido,
      fidelidadeService,
      service: new AgendamentosService(
        dataSource,
        emailService,
        fidelidadeService as unknown as FidelidadeService,
        montarNotificacoes().notificacoesService,
        montarAvaliacoes().avaliacoesClienteService,
      ),
    };
  }

  it('conclui agendamentos vencidos antes de buscar os concluídos do fim do dia (evita corrida à meia-noite)', async () => {
    const { service, managerGeral } = montarFimDoDia({ pendentesIds: [] });

    await service.processarConcluidosDoFimDoDia();

    expect(managerGeral.update).toHaveBeenCalledWith(
      Agendamento,
      {
        status: StatusAgendamento.PENDENTE,
        dataHoraFim: LessThan(MEIA_NOITE_BRASILIA),
      },
      { status: StatusAgendamento.CONCLUIDO },
    );
    expect(managerGeral.update.mock.invocationCallOrder[0]).toBeLessThan(
      managerGeral.find.mock.invocationCallOrder[0],
    );
  });

  it('busca apenas agendamentos CONCLUIDO com pontosProcessadosEm nulo e dataHoraFim antes do início do dia em Brasília', async () => {
    const { service, managerGeral } = montarFimDoDia({ pendentesIds: [] });

    await service.processarConcluidosDoFimDoDia();

    expect(managerGeral.find).toHaveBeenCalledWith(Agendamento, {
      where: {
        status: StatusAgendamento.CONCLUIDO,
        pontosProcessadosEm: IsNull(),
        dataHoraFim: LessThan(new Date('2030-10-22T00:00:00-03:00')),
      },
      select: { id: true },
      loadEagerRelations: false,
    });
  });

  it('credita os pontos, preenche pontosProcessadosEm na mesma transação e envia e-mail com pontos e saldo após o commit', async () => {
    const {
      service,
      registros,
      managerTransacao,
      queryRunner,
      fidelidadeService,
      enviarAgendamentoConcluido,
    } = montarFimDoDia({ pontos: 15, fidelidade: true, saldoResultante: 40 });

    await service.processarConcluidosDoFimDoDia();

    expect(fidelidadeService.creditarPontosNaTransacao).toHaveBeenCalledWith(
      managerTransacao,
      'cliente-1',
      'estab-1',
      15,
    );
    expect(registros.get('agend-1')?.pontosProcessadosEm).toEqual(MEIA_NOITE_BRASILIA);
    expect(managerTransacao.save).toHaveBeenCalledWith(
      Agendamento,
      expect.objectContaining({
        id: 'agend-1',
        pontosProcessadosEm: MEIA_NOITE_BRASILIA,
      }),
    );
    expect(queryRunner.commitTransaction.mock.invocationCallOrder[0]).toBeLessThan(
      enviarAgendamentoConcluido.mock.invocationCallOrder[0],
    );
    expect(enviarAgendamentoConcluido).toHaveBeenCalledWith({
      destinatarioEmail: 'ana@email.com',
      destinatarioNome: 'Ana',
      servicoNome: 'Corte masculino',
      estabelecimentoNome: 'Barbearia Central',
      dataHoraInicio: new Date('2030-10-20T14:00:00-03:00'),
      linkAvaliacao: 'http://localhost:5173/cliente/agendamentos/agend-1/avaliar',
      pontosGanhos: 15,
      saldoPontos: 40,
    });
  });

  it('processa sem creditar pontos e envia e-mail sem pontos quando a fidelidade do estabelecimento está desligada', async () => {
    const { service, registros, fidelidadeService, enviarAgendamentoConcluido } = montarFimDoDia({
      pontos: 15,
      fidelidade: false,
    });

    await service.processarConcluidosDoFimDoDia();

    expect(fidelidadeService.creditarPontosNaTransacao).not.toHaveBeenCalled();
    expect(registros.get('agend-1')?.pontosProcessadosEm).toEqual(MEIA_NOITE_BRASILIA);
    expect(enviarAgendamentoConcluido).toHaveBeenCalledWith(
      expect.objectContaining({
        pontosGanhos: undefined,
        saldoPontos: undefined,
      }),
    );
  });

  it('processa sem creditar pontos e envia e-mail sem pontos quando o serviço oferece zero pontos', async () => {
    const { service, registros, fidelidadeService, enviarAgendamentoConcluido } = montarFimDoDia({
      pontos: 0,
      fidelidade: true,
    });

    await service.processarConcluidosDoFimDoDia();

    expect(fidelidadeService.creditarPontosNaTransacao).not.toHaveBeenCalled();
    expect(registros.get('agend-1')?.pontosProcessadosEm).toEqual(MEIA_NOITE_BRASILIA);
    expect(enviarAgendamentoConcluido).toHaveBeenCalledWith(
      expect.objectContaining({
        pontosGanhos: undefined,
        saldoPontos: undefined,
      }),
    );
  });

  it('garante processamento único: não credita nem reenvia e-mail se pontosProcessadosEm já estiver preenchido ou status não for CONCLUIDO', async () => {
    const jaProcessado = montarFimDoDia({
      pontosProcessadosEm: new Date('2030-10-21T00:00:00-03:00'),
    });
    await jaProcessado.service.processarConcluidosDoFimDoDia();
    expect(jaProcessado.fidelidadeService.creditarPontosNaTransacao).not.toHaveBeenCalled();
    expect(jaProcessado.managerTransacao.save).not.toHaveBeenCalled();
    expect(jaProcessado.enviarAgendamentoConcluido).not.toHaveBeenCalled();

    for (const status of [StatusAgendamento.CANCELADO, StatusAgendamento.NAO_COMPARECEU]) {
      const naoConcluido = montarFimDoDia({ status });
      await naoConcluido.service.processarConcluidosDoFimDoDia();
      expect(naoConcluido.fidelidadeService.creditarPontosNaTransacao).not.toHaveBeenCalled();
      expect(naoConcluido.managerTransacao.save).not.toHaveBeenCalled();
      expect(naoConcluido.enviarAgendamentoConcluido).not.toHaveBeenCalled();
    }
  });

  it('recupera e processa múltiplos agendamentos pendentes de dias anteriores sem duplicar pontos', async () => {
    const { service, registros, fidelidadeService, enviarAgendamentoConcluido } = montarFimDoDia({
      pendentesIds: ['agend-ontem', 'agend-anteontem'],
      pontos: 10,
      fidelidade: true,
    });

    await service.processarConcluidosDoFimDoDia();
    // Segunda execução consecutiva: registros já estão com pontosProcessadosEm preenchido
    await service.processarConcluidosDoFimDoDia();

    expect(fidelidadeService.creditarPontosNaTransacao).toHaveBeenCalledTimes(2);
    expect(enviarAgendamentoConcluido).toHaveBeenCalledTimes(2);
    expect(registros.get('agend-ontem')?.pontosProcessadosEm).toEqual(MEIA_NOITE_BRASILIA);
    expect(registros.get('agend-anteontem')?.pontosProcessadosEm).toEqual(MEIA_NOITE_BRASILIA);
  });

  it('mantém os pontos creditados e não falha se o envio do e-mail der erro', async () => {
    const { service, managerGeral, queryRunner, fidelidadeService } = montarFimDoDia();
    managerGeral.findOneOrFail.mockRejectedValueOnce(new Error('Falha ao buscar destinatário'));

    await expect(service.processarConcluidosDoFimDoDia()).resolves.toBeUndefined();

    expect(fidelidadeService.creditarPontosNaTransacao).toHaveBeenCalledTimes(1);
    expect(queryRunner.commitTransaction).toHaveBeenCalledTimes(1);
    expect(queryRunner.rollbackTransaction).not.toHaveBeenCalled();
  });

  it('continua processando os próximos agendamentos da fila quando um deles falha', async () => {
    const {
      service,
      registros,
      managerTransacao,
      queryRunner,
      fidelidadeService,
      enviarAgendamentoConcluido,
    } = montarFimDoDia({
      pendentesIds: ['agend-falha', 'agend-sucesso'],
      pontos: 10,
      fidelidade: true,
      saldoResultante: 30,
    });

    let consultasEstabelecimento = 0;
    managerTransacao.findOne.mockImplementation(
      async (entidade: unknown, filtro?: { where?: { id?: string } }) => {
        if (entidade === Agendamento) {
          return registros.get(filtro?.where?.id ?? '') ?? null;
        }
        if (entidade === Estabelecimento) {
          consultasEstabelecimento += 1;
          if (consultasEstabelecimento === 1) return null;
          return { id: 'estab-1', nome: 'Barbearia Central', fidelidade: true };
        }
        return null;
      },
    );

    await expect(service.processarConcluidosDoFimDoDia()).resolves.toBeUndefined();

    expect(queryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
    expect(queryRunner.commitTransaction).toHaveBeenCalledTimes(1);
    expect(registros.get('agend-falha')?.pontosProcessadosEm).toBeNull();
    expect(registros.get('agend-sucesso')?.pontosProcessadosEm).toEqual(MEIA_NOITE_BRASILIA);
    expect(fidelidadeService.creditarPontosNaTransacao).toHaveBeenCalledTimes(1);
    expect(enviarAgendamentoConcluido).toHaveBeenCalledTimes(1);
    expect(enviarAgendamentoConcluido).toHaveBeenCalledWith(
      expect.objectContaining({
        linkAvaliacao: 'http://localhost:5173/cliente/agendamentos/agend-sucesso/avaliar',
        pontosGanhos: 10,
        saldoPontos: 30,
      }),
    );
  });
});
