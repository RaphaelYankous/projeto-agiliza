import { ConflictException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { Cliente } from '../src/clientes/entities/cliente.entity.js';
import { EmailService } from '../src/email/email.service.js';
import { ClienteEstabelecimento } from '../src/fidelidade/entities/cliente-estabelecimento.entity.js';
import { FidelidadeClienteController } from '../src/fidelidade/fidelidade-cliente.controller.js';
import { FidelidadeClienteService } from '../src/fidelidade/fidelidade-cliente.service.js';
import { Role } from '../src/usuarios/entities/usuario.entity.js';
import { ID } from './helpers/fixtures.js';
import { criarAppTeste, testarRotasProtegidas, type AppTeste } from './helpers/http-app.js';

const rota = '/api/fidelidade';

describe('Fidelidade do cliente — HTTP', () => {
  const service = { listarMeusPontos: vi.fn(), resgatar: vi.fn() };
  let contexto: AppTeste;

  beforeAll(async () => {
    contexto = await criarAppTeste({
      controllers: [FidelidadeClienteController],
      providers: [{ provide: FidelidadeClienteService, useValue: service }],
    });
  });

  beforeEach(() => vi.clearAllMocks());
  afterAll(async () => contexto?.app.close());

  testarRotasProtegidas(() => contexto, [
    { metodo: 'get', caminho: `${rota}/meus-pontos` },
    { metodo: 'post', caminho: `${rota}/premios/premio-1/resgatar` },
  ]);

  it.each([Role.PROFISSIONAL, Role.GESTOR])('nega as rotas de fidelidade para %s', async (role) => {
    await request(contexto.app.getHttpServer())
      .get(`${rota}/meus-pontos`)
      .auth(contexto.token(role), { type: 'bearer' })
      .expect(403);
    await request(contexto.app.getHttpServer())
      .post(`${rota}/premios/premio-1/resgatar`)
      .auth(contexto.token(role), { type: 'bearer' })
      .expect(403);
    expect(service.listarMeusPontos).not.toHaveBeenCalled();
    expect(service.resgatar).not.toHaveBeenCalled();
  });

  it('lista os saldos do usuário autenticado', async () => {
    const saldos = [{ id: 'estabelecimento-1', nome: 'Barbearia', fidelidade: true, pontos: 10 }];
    service.listarMeusPontos.mockResolvedValueOnce(saldos);

    const resposta = await request(contexto.app.getHttpServer())
      .get(`${rota}/meus-pontos`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(200);

    expect(resposta.body).toEqual(saldos);
    expect(service.listarMeusPontos).toHaveBeenCalledWith(ID);
  });

  it('retorna uma lista vazia quando o cliente não tem vínculos', async () => {
    service.listarMeusPontos.mockResolvedValueOnce([]);

    const resposta = await request(contexto.app.getHttpServer())
      .get(`${rota}/meus-pontos`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(200);

    expect(resposta.body).toEqual([]);
  });

  it('resgata o prêmio usando o usuário autenticado e o ID da rota', async () => {
    const comprovante = { pontosGastos: 200, saldoRestante: 25 };
    service.resgatar.mockResolvedValueOnce(comprovante);

    const resposta = await request(contexto.app.getHttpServer())
      .post(`${rota}/premios/premio-1/resgatar`)
      .auth(contexto.token(Role.CLIENTE, 'usuario-2'), { type: 'bearer' })
      .expect(201);

    expect(resposta.body).toEqual(comprovante);
    expect(service.resgatar).toHaveBeenCalledWith('usuario-2', 'premio-1');
  });

  it.each([
    [new ConflictException('Saldo de pontos insuficiente.'), 409],
    [new ConflictException('Fidelidade desligada.'), 409],
    [new NotFoundException('Prêmio não encontrado.'), 404],
  ])('retorna o erro de resgate como HTTP %i', async (erro, status) => {
    service.resgatar.mockRejectedValueOnce(erro);

    const resposta = await request(contexto.app.getHttpServer())
      .post(`${rota}/premios/premio-1/resgatar`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(status);

    expect(resposta.body.message).toBe(erro.message);
  });
});

describe('Fidelidade do cliente — HTTP com serviço real', () => {
  const clienteRepository = { findOne: vi.fn() };
  const saldoRepository = { find: vi.fn() };
  const manager = { findOne: vi.fn(), save: vi.fn() };
  const dataSource = { transaction: vi.fn() };
  const emailService = {
    enviarComprovanteResgate: vi.fn(),
    enviarComprovanteResgateGestor: vi.fn(),
  };
  let contexto: AppTeste;

  beforeAll(async () => {
    contexto = await criarAppTeste({
      controllers: [FidelidadeClienteController],
      providers: [
        FidelidadeClienteService,
        { provide: getRepositoryToken(Cliente), useValue: clienteRepository },
        { provide: getRepositoryToken(ClienteEstabelecimento), useValue: saldoRepository },
        { provide: DataSource, useValue: dataSource },
        { provide: EmailService, useValue: emailService },
      ],
    });
  });

  beforeEach(() => {
    vi.resetAllMocks();
    clienteRepository.findOne.mockResolvedValue({
      id: 'cliente-1',
      usuario: { nome: 'Ana', sobrenome: 'Silva', email: 'ana@example.com' },
    });
    dataSource.transaction.mockImplementation(async (operacao) => operacao(manager));
    manager.save.mockImplementation(async (_entidade, valor) => valor);
    emailService.enviarComprovanteResgate.mockResolvedValue(true);
    emailService.enviarComprovanteResgateGestor.mockResolvedValue(true);
  });

  afterAll(async () => contexto?.app.close());

  it('retorna comprovante e envia e-mails ao cliente e ao gestor após o resgate', async () => {
    const saldo = { clienteId: 'cliente-1', estabelecimentoId: 'estabelecimento-1', pontos: 250 };
    manager.findOne
      .mockResolvedValueOnce({
        id: 'premio-1', estabelecimentoId: 'estabelecimento-1',
        pontosNecessarios: 200, desconto: 50, servico: { id: 'servico-1', nome: 'Corte' },
      })
      .mockResolvedValueOnce({ id: 'estabelecimento-1', nome: 'Barbearia', fidelidade: true, gestorId: 'gestor-1' })
      .mockResolvedValueOnce(saldo)
      .mockResolvedValueOnce({ id: 'gestor-1', nome: 'Carlos', sobrenome: 'Gestor', email: 'gestor@example.com' });

    const resposta = await request(contexto.app.getHttpServer())
      .post(`${rota}/premios/premio-1/resgatar`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(201);

    expect(resposta.body).toMatchObject({
      estabelecimento: { id: 'estabelecimento-1', nome: 'Barbearia' },
      servico: { id: 'servico-1', nome: 'Corte' },
      desconto: 50, pontosGastos: 200, saldoRestante: 50,
    });
    expect(resposta.body.dataHora).toEqual(expect.any(String));
    expect(manager.save).toHaveBeenCalledWith(ClienteEstabelecimento, expect.objectContaining({ pontos: 50 }));
    expect(emailService.enviarComprovanteResgate).toHaveBeenCalledWith(expect.objectContaining({
      destinatarioEmail: 'ana@example.com', pontosGastos: 200, saldoRestante: 50,
    }));
    expect(emailService.enviarComprovanteResgateGestor).toHaveBeenCalledWith(expect.objectContaining({
      destinatarioEmail: 'gestor@example.com', clienteNome: 'Ana Silva', clienteEmail: 'ana@example.com',
    }));
    expect(dataSource.transaction.mock.invocationCallOrder[0]).toBeLessThan(
      emailService.enviarComprovanteResgate.mock.invocationCallOrder[0],
    );
  });

  it('mantém a resposta de sucesso mesmo quando o e-mail do gestor falha', async () => {
    manager.findOne
      .mockResolvedValueOnce({ estabelecimentoId: 'estabelecimento-1', pontosNecessarios: 200, desconto: 50, servico: { id: 'servico-1', nome: 'Corte' } })
      .mockResolvedValueOnce({ id: 'estabelecimento-1', nome: 'Barbearia', fidelidade: true, gestorId: 'gestor-1' })
      .mockResolvedValueOnce({ clienteId: 'cliente-1', estabelecimentoId: 'estabelecimento-1', pontos: 250 })
      .mockResolvedValueOnce({ id: 'gestor-1', nome: 'Carlos', sobrenome: 'Gestor', email: 'gestor@example.com' });
    emailService.enviarComprovanteResgateGestor.mockRejectedValueOnce(new Error('Falha ao enviar'));

    const resposta = await request(contexto.app.getHttpServer())
      .post(`${rota}/premios/premio-1/resgatar`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(201);

    expect(resposta.body.saldoRestante).toBe(50);
    expect(emailService.enviarComprovanteResgate).toHaveBeenCalled();
    expect(emailService.enviarComprovanteResgateGestor).toHaveBeenCalled();
  });

  it('responde 404 para prêmio inexistente sem alterar saldo ou enviar e-mail', async () => {
    manager.findOne.mockResolvedValueOnce(null);

    await request(contexto.app.getHttpServer())
      .post(`${rota}/premios/inexistente/resgatar`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(404);

    expect(manager.save).not.toHaveBeenCalled();
    expect(emailService.enviarComprovanteResgate).not.toHaveBeenCalled();
    expect(emailService.enviarComprovanteResgateGestor).not.toHaveBeenCalled();
  });

  it('responde 409 para fidelidade desligada sem alterar saldo ou enviar e-mail', async () => {
    manager.findOne
      .mockResolvedValueOnce({ estabelecimentoId: 'estabelecimento-1' })
      .mockResolvedValueOnce({ id: 'estabelecimento-1', fidelidade: false });

    await request(contexto.app.getHttpServer())
      .post(`${rota}/premios/premio-1/resgatar`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(409);

    expect(manager.save).not.toHaveBeenCalled();
    expect(emailService.enviarComprovanteResgate).not.toHaveBeenCalled();
    expect(emailService.enviarComprovanteResgateGestor).not.toHaveBeenCalled();
  });

  it('responde 409 para saldo insuficiente sem alterar saldo ou enviar e-mail', async () => {
    manager.findOne
      .mockResolvedValueOnce({ estabelecimentoId: 'estabelecimento-1', pontosNecessarios: 200 })
      .mockResolvedValueOnce({ id: 'estabelecimento-1', fidelidade: true })
      .mockResolvedValueOnce({ clienteId: 'cliente-1', estabelecimentoId: 'estabelecimento-1', pontos: 199 });

    await request(contexto.app.getHttpServer())
      .post(`${rota}/premios/premio-1/resgatar`)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(409);

    expect(manager.save).not.toHaveBeenCalled();
    expect(emailService.enviarComprovanteResgate).not.toHaveBeenCalled();
    expect(emailService.enviarComprovanteResgateGestor).not.toHaveBeenCalled();
  });
});
