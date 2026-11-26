import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Cliente } from '../src/clientes/entities/cliente.entity.js';
import { PerfilClienteController } from '../src/perfil-cliente/perfil-cliente.controller.js';
import { PerfilClienteService } from '../src/perfil-cliente/perfil-cliente.service.js';
import { Role } from '../src/usuarios/entities/usuario.entity.js';
import { cliente, dadosPessoa, ID } from './helpers/fixtures.js';
import { criarAppTeste, testarRotasProtegidas, type AppTeste } from './helpers/http-app.js';

const rota = '/api/meu-perfil-cliente';

describe('Perfil cliente — HTTP', () => {
  const service = { consultar: vi.fn() };
  let contexto: AppTeste;
  beforeAll(async () => {
    contexto = await criarAppTeste({
      controllers: [PerfilClienteController],
      providers: [{ provide: PerfilClienteService, useValue: service }],
    });
  });
  beforeEach(() => {
    vi.clearAllMocks();
    service.consultar.mockResolvedValue({
      nome: 'Camila',
      sobrenome: 'Ferreira',
      email: 'camila@example.com',
    });
  });
  afterAll(async () => contexto?.app.close());

  testarRotasProtegidas(() => contexto, [
    { metodo: 'get', caminho: rota },
  ]);

  it.each([Role.PROFISSIONAL, Role.GESTOR])('nega acesso de %s ao perfil', async (role) => {
    await request(contexto.app.getHttpServer())
      .get(rota)
      .auth(contexto.token(role), { type: 'bearer' })
      .expect(403);
    expect(service.consultar).not.toHaveBeenCalled();
  });

  it('consulta o perfil de quem está no token', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .get(rota)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(200);
    expect(resposta.body).toEqual({
      nome: 'Camila',
      sobrenome: 'Ferreira',
      email: 'camila@example.com',
    });
    expect(service.consultar).toHaveBeenCalledWith(ID);
  });

  it('usa o usuário do token, e não um id enviado na requisição', async () => {
    await request(contexto.app.getHttpServer())
      .get(rota)
      .query({ usuarioId: 'outro-usuario', clienteId: 'outro-cliente' })
      .auth(contexto.token(Role.CLIENTE, 'usuario-2'), { type: 'bearer' })
      .expect(200);
    expect(service.consultar).toHaveBeenCalledWith('usuario-2');
  });
});

describe('Perfil cliente — resposta HTTP com o service real', () => {
  const clienteRepository = { findOne: vi.fn() };
  let contexto: AppTeste;
  beforeAll(async () => {
    contexto = await criarAppTeste({
      controllers: [PerfilClienteController],
      providers: [
        PerfilClienteService,
        { provide: getRepositoryToken(Cliente), useValue: clienteRepository },
      ],
    });
  });
  beforeEach(() => {
    vi.clearAllMocks();
    clienteRepository.findOne.mockResolvedValue(Object.assign(cliente(), { id: 'cliente-1' }));
  });
  afterAll(async () => contexto?.app.close());

  it('devolve só id, nome, sobrenome e e-mail, sem senha, CPF nem telefone', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .get(rota)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(200);
    expect(resposta.body).toEqual({
      id: 'cliente-1',
      nome: dadosPessoa.nome,
      sobrenome: dadosPessoa.sobrenome,
      email: dadosPessoa.email,
    });
    expect(clienteRepository.findOne).toHaveBeenCalledWith({ where: { usuarioId: ID } });
  });

  it('GET do perfil retorna 404 quando o usuário não tem vínculo de cliente', async () => {
    clienteRepository.findOne.mockResolvedValueOnce(null);
    const resposta = await request(contexto.app.getHttpServer())
      .get(rota)
      .auth(contexto.token(Role.CLIENTE), { type: 'bearer' })
      .expect(404);
    expect(resposta.body).toMatchObject({
      statusCode: 404,
      message: 'Cliente não encontrado.',
    });
  });
});