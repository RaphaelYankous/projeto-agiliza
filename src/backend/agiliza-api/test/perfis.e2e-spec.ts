import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { ClientesController } from '../src/clientes/clientes.controller.js';
import { ClientesService } from '../src/clientes/clientes.service.js';
import { Cliente } from '../src/clientes/entities/cliente.entity.js';
import { GestoresController } from '../src/gestores/gestores.controller.js';
import { GestoresService } from '../src/gestores/gestores.service.js';
import { Gestor } from '../src/gestores/entities/gestor.entity.js';
import { Usuario, Role } from '../src/usuarios/entities/usuario.entity.js';
import { dadosPessoa, usuario, ID } from './helpers/fixtures.js';
import { perfisMock } from './helpers/perfis.js';
import { criarAppTeste, testarRotasProtegidas, type AppTeste } from './helpers/http-app.js';

describe.each([
  {
    nome: 'Clientes',
    tipo: 'cliente' as const,
    rota: '/api/clientes',
    controller: ClientesController,
    service: ClientesService,
    entidade: Cliente,
  },
  {
    nome: 'Gestores',
    tipo: 'gestor' as const,
    rota: '/api/gestores',
    controller: GestoresController,
    service: GestoresService,
    entidade: Gestor,
  },
])('$nome — HTTP', ({ tipo, rota, controller, service, entidade }) => {
  let contexto: AppTeste;
  let mocks: ReturnType<typeof perfisMock>;
  const repository = {};
  const usuarioRepository = {};
  const dataSource = {};
  beforeAll(async () => {
    contexto = await criarAppTeste({
      controllers: [controller],
      providers: [
        service,
        { provide: getRepositoryToken(entidade), useValue: repository },
        { provide: getRepositoryToken(Usuario), useValue: usuarioRepository },
        { provide: DataSource, useValue: dataSource },
      ],
    });
  });
  beforeEach(() => {
    mocks = perfisMock(tipo);
    Object.assign(repository, mocks.repository);
    Object.assign(usuarioRepository, mocks.usuarioRepository);
    Object.assign(dataSource, mocks.dataSource);
  });
  afterAll(async () => contexto?.app.close());

  testarRotasProtegidas(
    () => contexto,
    [
      { metodo: 'get', caminho: rota },
      { metodo: 'get', caminho: `${rota}/${ID}` },
      { metodo: 'patch', caminho: `${rota}/${ID}` },
      { metodo: 'delete', caminho: `${rota}/${ID}` },
    ],
  );

  it('POST público cria perfil sem expor senha nem hash', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .post(rota)
      .send(dadosPessoa)
      .expect(201);
    expect(resposta.body).toMatchObject({
      usuarioId: ID,
      usuario: { email: dadosPessoa.email, perfil: tipo },
    });
    expect(resposta.body.usuario).not.toHaveProperty('senha');
    expect(mocks.manager.save).toHaveBeenCalledTimes(2);
  });

  it('POST rejeita email inválido antes da persistência', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .post(rota)
      .send({ ...dadosPessoa, email: 'invalido' })
      .expect(400);
    expect(resposta.body.message).toEqual(
      expect.arrayContaining([expect.stringContaining('email')]),
    );
    expect(mocks.manager.save).not.toHaveBeenCalled();
  });

  it('GET lista perfis sem senha', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .get(rota)
      .auth(contexto.token(), { type: 'bearer' })
      .expect(200);
    expect(resposta.body).toHaveLength(1);
    expect(resposta.body[0].usuario).not.toHaveProperty('senha');
  });

  it('GET aceita lista vazia', async () => {
    mocks.repository.find.mockResolvedValueOnce([]);
    const resposta = await request(contexto.app.getHttpServer())
      .get(rota)
      .auth(contexto.token(), { type: 'bearer' })
      .expect(200);
    expect(resposta.body).toEqual([]);
  });

  it('GET /:id carrega o usuário vinculado sem senha', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .get(`${rota}/${ID}`)
      .auth(contexto.token(), { type: 'bearer' })
      .expect(200);
    expect(resposta.body).toMatchObject({ usuarioId: ID });
    expect(resposta.body.usuario).not.toHaveProperty('senha');
  });

  it('PATCH altera dados e retorna o usuário atualizado sem senha', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .patch(`${rota}/${ID}`)
      .auth(contexto.token(), { type: 'bearer' })
      .send({ nome: 'Maria' })
      .expect(200);
    expect(resposta.body.usuario).toMatchObject({ nome: 'Maria', email: dadosPessoa.email });
    expect(resposta.body.usuario).not.toHaveProperty('senha');
  });

  it('PATCH rejeita email inválido', async () => {
    await request(contexto.app.getHttpServer())
      .patch(`${rota}/${ID}`)
      .auth(contexto.token(), { type: 'bearer' })
      .send({ email: 'invalido' })
      .expect(400);
    expect(mocks.manager.save).not.toHaveBeenCalled();
  });

  it.each(['get', 'patch', 'delete'] as const)(
    '%s retorna 404 para perfil inexistente',
    async (metodo) => {
      mocks.repository.findOne.mockResolvedValueOnce(null);
      await request(contexto.app.getHttpServer())
        [metodo](`${rota}/${ID}`)
        .auth(contexto.token(), { type: 'bearer' })
        .send({})
        .expect(404);
      expect(mocks.manager.save).not.toHaveBeenCalled();
      expect(mocks.usuarioRepository.delete).not.toHaveBeenCalled();
    },
  );

  it('DELETE remove o usuário vinculado e retorna 204 sem body', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .delete(`${rota}/${ID}`)
      .auth(contexto.token(), { type: 'bearer' })
      .expect(204);
    expect(resposta.text).toBe('');
    expect(mocks.usuarioRepository.delete).toHaveBeenCalledWith(ID);
  });

  if (tipo === 'gestor') {
    it.each([Role.CLIENTE, Role.PROFISSIONAL])(
      'nega todas as operações protegidas ao perfil %s',
      async (role) => {
        for (const metodo of ['get', 'patch', 'delete'] as const) {
          await request(contexto.app.getHttpServer())
            [metodo](`${rota}/${ID}`)
            .auth(contexto.token(role), { type: 'bearer' })
            .send({})
            .expect(403);
        }
        await request(contexto.app.getHttpServer())
          .get(rota)
          .auth(contexto.token(role), { type: 'bearer' })
          .expect(403);
        expect(mocks.repository.findOne).not.toHaveBeenCalled();
        expect(mocks.manager.save).not.toHaveBeenCalled();
      },
    );

    it('POST converte duplicidade da transação em 409', async () => {
      mocks.dataSource.transaction.mockRejectedValueOnce({ code: 'ER_DUP_ENTRY' });
      await request(contexto.app.getHttpServer()).post(rota).send(dadosPessoa).expect(409);
    });

    it('PATCH converte duplicidade da transação em 409', async () => {
      mocks.dataSource.transaction.mockRejectedValueOnce({ code: 'ER_DUP_ENTRY' });
      await request(contexto.app.getHttpServer())
        .patch(`${rota}/${ID}`)
        .auth(contexto.token(), { type: 'bearer' })
        .send({ email: 'outro@example.com' })
        .expect(409);
    });
  } else {
    it.each(['email', 'cpf'])('POST retorna 409 para %s duplicado', async (campo) => {
      mocks.usuarioRepository.findOne.mockImplementation(async (opcoes: unknown) => {
        const where = (opcoes as { where: Record<string, unknown> }).where;
        return campo in where ? usuario() : null;
      });
      await request(contexto.app.getHttpServer()).post(rota).send(dadosPessoa).expect(409);
      expect(mocks.runner.startTransaction).not.toHaveBeenCalled();
    });

    it('POST desfaz a transação e retorna 400 em falha de gravação', async () => {
      mocks.manager.save.mockRejectedValueOnce(new Error('Falha ao gravar'));
      await request(contexto.app.getHttpServer()).post(rota).send(dadosPessoa).expect(400);
      expect(mocks.runner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(mocks.runner.release).toHaveBeenCalledTimes(1);
    });

    it('PATCH retorna 409 quando email pertence a outro usuário', async () => {
      mocks.usuarioRepository.findOne.mockResolvedValueOnce(
        Object.assign(usuario(), { id: 'outro' }),
      );
      await request(contexto.app.getHttpServer())
        .patch(`${rota}/${ID}`)
        .auth(contexto.token(), { type: 'bearer' })
        .send({ email: 'outro@example.com' })
        .expect(409);
      expect(mocks.runner.rollbackTransaction).toHaveBeenCalledTimes(1);
    });

    it('PATCH retorna 404 para usuário vinculado ausente', async () => {
      mocks.manager.findOne.mockResolvedValueOnce(null);
      await request(contexto.app.getHttpServer())
        .patch(`${rota}/${ID}`)
        .auth(contexto.token(), { type: 'bearer' })
        .send({ nome: 'Maria' })
        .expect(404);
    });

    it('PATCH com foto null remove a foto', async () => {
      await request(contexto.app.getHttpServer())
        .patch(`${rota}/${ID}`)
        .auth(contexto.token(), { type: 'bearer' })
        .send({ fotoPerfil: null })
        .expect(200);
      expect(mocks.manager.update).toHaveBeenCalledWith(
        Usuario,
        { id: ID },
        { fotoPerfil: null },
      );
    });
  }
});
