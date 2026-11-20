import { DataSource } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { AgendamentosController } from '../src/agendamentos/agendamentos.controller.js';
import { AgendamentosService } from '../src/agendamentos/agendamentos.service.js';
import { Agendamento, StatusAgendamento } from '../src/agendamentos/entities/agendamento.entity.js';
import { Cliente } from '../src/clientes/entities/cliente.entity.js';
import { Profissional } from '../src/profissionais/entities/profissional.entity.js';
import { Servico } from '../src/servicos/entities/servico.entity.js';
import { BloqueioAgenda } from '../src/agenda/entities/bloqueio-agenda.entity.js';
import { AvaliacoesClienteService } from '../src/avaliacoes/avaliacoes-cliente.service.js';
import { EmailService } from '../src/email/email.service.js';
import { FidelidadeService } from '../src/fidelidade/fidelidade.service.js';
import { NotificacoesService } from '../src/notificacoes/notificacoes.service.js';
import { ClienteEstabelecimento } from '../src/fidelidade/entities/cliente-estabelecimento.entity.js';
import { Estabelecimento } from '../src/estabelecimentos/entities/estabelecimento.entity.js';
import { Role } from '../src/usuarios/entities/usuario.entity.js';
import { ESTABELECIMENTO_ID, ID } from './helpers/fixtures.js';
import { agendamentosMock, AGORA, dadosAgendamento, INICIO } from './helpers/agendamentos.js';
import { criarAppTeste, testarRotasProtegidas, type AppTeste } from './helpers/http-app.js';

describe('Agendamentos — HTTP', () => {
  let contexto: AppTeste;
  let mocks: ReturnType<typeof agendamentosMock>;
  const dataSource = {};
  const email = {};
  const fidelidadeRepository = {};
  const notificacoes = { criarParaAgendamento: vi.fn(async () => undefined) };
  const avaliacoesCliente = { removerPorAgendamento: vi.fn(async () => undefined) };
  beforeAll(async () => {
    contexto = await criarAppTeste({
      controllers: [AgendamentosController],
      providers: [
        AgendamentosService,
        FidelidadeService,
        { provide: getRepositoryToken(ClienteEstabelecimento), useValue: fidelidadeRepository },
        { provide: DataSource, useValue: dataSource },
        { provide: EmailService, useValue: email },
        { provide: NotificacoesService, useValue: notificacoes },
        { provide: AvaliacoesClienteService, useValue: avaliacoesCliente },
      ],
    });
  });
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AGORA);
    vi.clearAllMocks();
    mocks = agendamentosMock();
    Object.assign(dataSource, mocks.dataSource);
    Object.assign(email, mocks.email);
    Object.assign(fidelidadeRepository, mocks.fidelidadeRepository);
  });
  afterEach(() => vi.useRealTimers());
  afterAll(async () => contexto?.app.close());
  testarRotasProtegidas(
    () => contexto,
    [
      { metodo: 'post', caminho: '/api/agendamentos' },
      { metodo: 'get', caminho: '/api/agendamentos/meus' },
      { metodo: 'delete', caminho: `/api/agendamentos/${ID}` },
      { metodo: 'post', caminho: `/api/agendamentos/${ID}/nao-compareceu` },
    ],
  );

  it.each([Role.GESTOR, Role.PROFISSIONAL])(
    'nega criação ao perfil %s',
    async (role) => {
      await request(contexto.app.getHttpServer())
        .post('/api/agendamentos')
        .auth(contexto.token(role), { type: 'bearer' })
        .send(dadosAgendamento)
        .expect(403);
      expect(mocks.dataSource.createQueryRunner).not.toHaveBeenCalled();
    },
  );

  it('POST /:id/nao-compareceu nega acesso ao cliente', async () => {
    await request(contexto.app.getHttpServer())
      .post(`/api/agendamentos/${ID}/nao-compareceu`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(403);
    expect(mocks.dataSource.createQueryRunner).not.toHaveBeenCalled();
  });

  it.each([Role.GESTOR, Role.PROFISSIONAL])(
    'GET /meus nega a listagem ao perfil %s',
    async (role) => {
      await request(contexto.app.getHttpServer())
        .get('/api/agendamentos/meus')
        .auth(contexto.token(role), { type: 'bearer' })
        .expect(403);
      expect(mocks.manager.find).not.toHaveBeenCalled();
    },
  );

  it('GET /meus retorna 200 com os agendamentos do cliente do JWT e sem dados extras', async () => {
    mocks.manager.find.mockImplementation(async (entidade: Function) => {
      if (entidade === Agendamento) {
        return [
          Object.assign(new Agendamento(), {
            id: ID,
            status: StatusAgendamento.CONCLUIDO,
            clienteId: ID,
            dataHoraInicio: new Date(INICIO),
            dataHoraFim: new Date('2030-10-21T10:40:00'),
            servico: { id: ID, nome: 'Corte' },
            profissional: {
              id: ID,
              estabelecimentoId: ESTABELECIMENTO_ID,
              usuario: { nome: 'Carlos', sobrenome: 'Souza' },
            },
          }),
        ];
      }
      if (entidade === Estabelecimento) {
        return [
          Object.assign(new Estabelecimento(), {
            id: ESTABELECIMENTO_ID,
            nome: 'Barbearia Central',
            fotoAtualizadaEm: new Date('2030-10-01T12:00:00'),
          }),
        ];
      }
      return [];
    });

    const resposta = await request(contexto.app.getHttpServer())
      .get('/api/agendamentos/meus')
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(200);

    expect(resposta.body).toEqual([
      {
        id: ID,
        status: StatusAgendamento.CONCLUIDO,
        clienteId: ID,
        dataHoraInicio: new Date(INICIO).toISOString(),
        dataHoraFim: new Date('2030-10-21T10:40:00').toISOString(),
        servico: { id: ID, nome: 'Corte' },
        profissional: { id: ID, nome: 'Carlos', sobrenome: 'Souza' },
        estabelecimento: {
          id: ESTABELECIMENTO_ID,
          nome: 'Barbearia Central',
          fotoAtualizadaEm: new Date('2030-10-01T12:00:00').toISOString(),
        },
      },
    ]);
    expect(mocks.manager.findOne).toHaveBeenCalledWith(Cliente, {
      where: { usuarioId: ID },
      loadEagerRelations: false,
    });
  });

  it('GET /meus retorna 404 quando o usuário logado não tem cadastro de cliente', async () => {
    mocks.registros.set(Cliente, null);

    await request(contexto.app.getHttpServer())
      .get('/api/agendamentos/meus')
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(404);
  });

  it('POST retorna 201, usa cliente do JWT, calcula fim e envia email após commit', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .post('/api/agendamentos')
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .send({ ...dadosAgendamento, clienteId: 'outro', status: 3 })
      .expect(201);
    expect(resposta.body).toMatchObject({
      id: ID,
      clienteId: ID,
      profissionalId: ID,
      servicoId: ID,
      status: StatusAgendamento.PENDENTE,
      dataHoraInicio: new Date(INICIO).toISOString(),
      dataHoraFim: new Date('2030-10-21T10:40:00').toISOString(),
    });
    expect(mocks.manager.findOne).toHaveBeenCalledWith(Cliente, {
      where: { usuarioId: ID },
      loadEagerRelations: false,
    });
    expect(mocks.runner.commitTransaction.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.email.enviarAgendamentoCriado.mock.invocationCallOrder[0],
    );
    expect(mocks.saldos.size).toBe(0);
  });

  it('POST rejeita data malformada antes de abrir transação', async () => {
    await request(contexto.app.getHttpServer())
      .post('/api/agendamentos')
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .send({ ...dadosAgendamento, dataHoraInicio: 'invalida' })
      .expect(400);
    expect(mocks.dataSource.createQueryRunner).not.toHaveBeenCalled();
  });

  it.each([
    '2030-10-19T10:00:00',
    '2030-10-21T08:00:00',
    '2030-10-21T17:30:00',
    '2030-10-21T10:15:00',
    '2030-10-21T10:00:30',
  ])('POST rejeita horário %s', async (dataHoraInicio) => {
    await request(contexto.app.getHttpServer())
      .post('/api/agendamentos')
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .send({ ...dadosAgendamento, dataHoraInicio })
      .expect(400);
    expect(mocks.manager.save).not.toHaveBeenCalled();
  });

  it.each([Cliente, Profissional, Servico])(
    'POST retorna 404 para %s ausente',
    async (entidade) => {
      mocks.registros.set(entidade, null);
      await request(contexto.app.getHttpServer())
        .post('/api/agendamentos')
        .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
        .send(dadosAgendamento)
        .expect(404);
      expect(mocks.runner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(mocks.runner.release).toHaveBeenCalledTimes(1);
    },
  );

  it('POST rejeita serviço de outro estabelecimento', async () => {
    Object.assign(mocks.registros.get(Servico)!, { estabelecimentoId: 'outro' });
    await request(contexto.app.getHttpServer())
      .post('/api/agendamentos')
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .send(dadosAgendamento)
      .expect(400);
  });

  it('POST rejeita ausência de disponibilidade do profissional', async () => {
    mocks.disponibilidades.splice(0);
    await request(contexto.app.getHttpServer())
      .post('/api/agendamentos')
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .send(dadosAgendamento)
      .expect(400);
  });

  it('POST rejeita bloqueio de dia inteiro', async () => {
    mocks.bloqueios.push(Object.assign(new BloqueioAgenda(), { horaInicio: null, horaFim: null }));
    await request(contexto.app.getHttpServer())
      .post('/api/agendamentos')
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .send(dadosAgendamento)
      .expect(400);
  });

  it('POST retorna 409 para horário ocupado sem enviar email', async () => {
    mocks.manager.exists.mockResolvedValueOnce(true);
    await request(contexto.app.getHttpServer())
      .post('/api/agendamentos')
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .send(dadosAgendamento)
      .expect(409);
    expect(mocks.email.enviarAgendamentoCriado).not.toHaveBeenCalled();
  });

  it('DELETE retorna 204, cancela sem apagar e envia email após commit', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .delete(`/api/agendamentos/${ID}`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(204);
    expect(resposta.text).toBe('');
    expect(mocks.manager.save).toHaveBeenCalledWith(
      expect.objectContaining({ status: StatusAgendamento.CANCELADO }),
    );
    expect(mocks.runner.commitTransaction.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.email.enviarAgendamentoCancelado.mock.invocationCallOrder[0],
    );
    expect(mocks.saldos.size).toBe(0);
  });

  it('DELETE retorna 403 para agendamento de outro cliente', async () => {
    Object.assign(mocks.registros.get(Agendamento)!, { clienteId: 'outro' });
    await request(contexto.app.getHttpServer())
      .delete(`/api/agendamentos/${ID}`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(403);
    expect(mocks.manager.save).not.toHaveBeenCalled();
  });

  it('DELETE retorna 404 para agendamento ausente', async () => {
    mocks.registros.set(Agendamento, null);
    await request(contexto.app.getHttpServer())
      .delete(`/api/agendamentos/${ID}`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(404);
  });

  it.each([Role.PROFISSIONAL, Role.GESTOR])(
    'DELETE permite cancelamento pelo %s vinculado e envia e-mail do estabelecimento',
    async (role) => {
      await request(contexto.app.getHttpServer())
        .delete(`/api/agendamentos/${ID}`)
        .auth(contexto.token(role), { type: 'bearer' })
        .expect(204);

      expect(mocks.manager.save).toHaveBeenCalledWith(
        expect.objectContaining({ status: StatusAgendamento.CANCELADO }),
      );
      expect(mocks.email.enviarAgendamentoCancelado).not.toHaveBeenCalled();
      expect(mocks.email.enviarAgendamentoCanceladoPeloEstabelecimento).toHaveBeenCalledWith(
        expect.objectContaining({
          estabelecimentoTelefone: '31999990000',
          estabelecimentoEmail: 'contato@example.com',
        }),
      );
      expect(notificacoes.criarParaAgendamento).toHaveBeenCalledWith(ID, 'agendamento_cancelado');
    },
  );

  it('DELETE retorna 403 para profissional sem vínculo e para gestor de outro estabelecimento', async () => {
    Object.assign(mocks.registros.get(Profissional)!, { usuarioId: 'outro-prof' });
    await request(contexto.app.getHttpServer())
      .delete(`/api/agendamentos/${ID}`)
      .auth(contexto.token(Role.PROFISSIONAL), { type: 'bearer' })
      .expect(403);

    Object.assign(mocks.registros.get(Estabelecimento)!, { gestorId: 'outro-gestor' });
    await request(contexto.app.getHttpServer())
      .delete(`/api/agendamentos/${ID}`)
      .auth(contexto.token(Role.GESTOR), { type: 'bearer' })
      .expect(403);

    expect(mocks.manager.save).not.toHaveBeenCalled();
  });

  it('DELETE retorna 409 com mensagem específica quando o atendimento já começou', async () => {
    vi.setSystemTime(new Date(INICIO));

    const resposta = await request(contexto.app.getHttpServer())
      .delete(`/api/agendamentos/${ID}`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(409);

    expect(resposta.body.message).toBe('Não é possível cancelar um atendimento que já começou.');
    expect(mocks.manager.save).not.toHaveBeenCalled();
  });

  it.each([StatusAgendamento.CANCELADO, StatusAgendamento.CONCLUIDO, StatusAgendamento.NAO_COMPARECEU])(
    'DELETE retorna 409 para status %s',
    async (status) => {
      Object.assign(mocks.registros.get(Agendamento)!, { status });
      await request(contexto.app.getHttpServer())
        .delete(`/api/agendamentos/${ID}`)
        .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
        .expect(409);
      expect(mocks.email.enviarAgendamentoCancelado).not.toHaveBeenCalled();
    },
  );

  it.each([Role.PROFISSIONAL, Role.GESTOR])(
    'POST /:id/nao-compareceu retorna 204 para %s vinculado e apaga a avaliação após commit',
    async (role) => {
      Object.assign(mocks.registros.get(Agendamento)!, {
        dataHoraInicio: new Date('2030-10-21T10:00:00-03:00'),
        status: StatusAgendamento.CONCLUIDO,
      });
      vi.setSystemTime(new Date('2030-10-21T15:00:00-03:00'));

      const resposta = await request(contexto.app.getHttpServer())
        .post(`/api/agendamentos/${ID}/nao-compareceu`)
        .auth(contexto.token(role), { type: 'bearer' })
        .expect(204);

      expect(resposta.text).toBe('');
      expect(mocks.manager.save).toHaveBeenCalledWith(
        expect.objectContaining({ status: StatusAgendamento.NAO_COMPARECEU }),
      );
      expect(avaliacoesCliente.removerPorAgendamento).toHaveBeenCalledWith(ID);
      expect(mocks.email.enviarAgendamentoCancelado).not.toHaveBeenCalled();
      expect(notificacoes.criarParaAgendamento).not.toHaveBeenCalled();
    },
  );

  it('POST /:id/nao-compareceu retorna 409 antes do início e após 23:59 de Brasília', async () => {
    Object.assign(mocks.registros.get(Agendamento)!, {
      dataHoraInicio: new Date('2030-10-21T10:00:00-03:00'),
    });

    vi.setSystemTime(new Date('2030-10-21T09:59:00-03:00'));
    await request(contexto.app.getHttpServer())
      .post(`/api/agendamentos/${ID}/nao-compareceu`)
      .auth(contexto.token(Role.PROFISSIONAL), { type: 'bearer' })
      .expect(409);

    vi.setSystemTime(new Date('2030-10-22T00:00:00-03:00'));
    await request(contexto.app.getHttpServer())
      .post(`/api/agendamentos/${ID}/nao-compareceu`)
      .auth(contexto.token(Role.GESTOR), { type: 'bearer' })
      .expect(409);

    expect(avaliacoesCliente.removerPorAgendamento).not.toHaveBeenCalled();
  });

  it('POST /:id/nao-compareceu retorna 403 sem vínculo', async () => {
    Object.assign(mocks.registros.get(Agendamento)!, {
      dataHoraInicio: new Date('2030-10-21T10:00:00-03:00'),
    });
    vi.setSystemTime(new Date('2030-10-21T15:00:00-03:00'));
    Object.assign(mocks.registros.get(Profissional)!, { usuarioId: 'outro-prof' });

    await request(contexto.app.getHttpServer())
      .post(`/api/agendamentos/${ID}/nao-compareceu`)
      .auth(contexto.token(Role.PROFISSIONAL), { type: 'bearer' })
      .expect(403);
    expect(mocks.manager.save).not.toHaveBeenCalled();
  });
});
