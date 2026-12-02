import bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';
import { TokenRedefinicaoSenha } from '../src/auth/entities/token-redefinicao-senha.entity.js';
import { EmailService } from '../src/email/email.service.js';
import { UsuariosController } from '../src/usuarios/usuarios.controller.js';
import { UsuariosService } from '../src/usuarios/usuarios.service.js';
import { Usuario, Role } from '../src/usuarios/entities/usuario.entity.js';
import { usuario, dadosPessoa, ID } from './helpers/fixtures.js';
import { repositoryMock } from './helpers/mocks.js';
import { criarAppTeste, testarRotasProtegidas, type AppTeste } from './helpers/http-app.js';

describe('Autenticação e usuários — HTTP', () => {
  let contexto: AppTeste;
  let senhaHash: string;
  const repository = repositoryMock(usuario());

  beforeAll(async () => {
    senhaHash = await bcrypt.hash(dadosPessoa.senha, 4);
    contexto = await criarAppTeste({
      controllers: [AuthController, UsuariosController],
      providers: [
        AuthService,
        UsuariosService,
        { provide: getRepositoryToken(Usuario), useValue: repository },
        // Dependências da recuperação de senha; as rotas testadas aqui não as usam.
        { provide: ConfigService, useValue: { get: vi.fn() } },
        { provide: EmailService, useValue: { enviarRecuperacaoSenha: vi.fn(async () => true) } },
        {
          provide: getRepositoryToken(TokenRedefinicaoSenha),
          useValue: { create: vi.fn(), save: vi.fn(), findOne: vi.fn() },
        },
      ],
    });
  });
  beforeEach(() => {
    Object.assign(repository, repositoryMock(Object.assign(usuario(), { senha: senhaHash })));
  });
  afterAll(async () => contexto?.app.close());

  testarRotasProtegidas(() => contexto, [{ metodo: 'get', caminho: '/api/usuarios/me/foto' }]);

  it.each([Role.CLIENTE, Role.GESTOR, Role.PROFISSIONAL])(
    'GET /usuarios/me/foto devolve a foto do usuário do token para o perfil %s',
    async (perfil) => {
      const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]);
      // A primeira leitura é do AuthGuard (versão do token); a segunda, a da foto.
      repository.findOne
        .mockResolvedValueOnce(usuario(perfil))
        .mockResolvedValueOnce(Object.assign(usuario(perfil), { fotoPerfil: png }));
      const resposta = await request(contexto.app.getHttpServer())
        .get('/api/usuarios/me/foto')
        .auth(contexto.token(perfil, 'usuario-2'), { type: 'bearer' })
        .expect(200);
      expect(resposta.body).toEqual({ foto: `data:image/png;base64,${png.toString('base64')}` });
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 'usuario-2' },
        select: { id: true, fotoPerfil: true },
      });
    },
  );

  it('GET /usuarios/me/foto devolve foto nula para usuário sem foto', async () => {
    repository.findOne
      .mockResolvedValueOnce(usuario())
      .mockResolvedValueOnce(Object.assign(usuario(), { fotoPerfil: null }));
    const resposta = await request(contexto.app.getHttpServer())
      .get('/api/usuarios/me/foto')
      .auth(contexto.token(), { type: 'bearer' })
      .expect(200);
    expect(resposta.body).toEqual({ foto: null });
  });

  it('login público retorna apenas access_token com JWT válido e expiração de oito horas', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: dadosPessoa.email, senha: dadosPessoa.senha })
      .expect(200);
    expect(Object.keys(resposta.body)).toEqual(['access_token']);
    const payload = await contexto.jwt.verifyAsync(resposta.body.access_token);
    expect(payload).toMatchObject({ sub: ID, email: dadosPessoa.email, role: Role.CLIENTE });
    expect(payload.exp - payload.iat).toBe(8 * 60 * 60);
  });

  it('login retorna 401 para email ausente', async () => {
    repository.findOneBy.mockResolvedValueOnce(null);
    await request(contexto.app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'ausente@example.com', senha: 'Senha123!' })
      .expect(401);
  });

  it('login retorna 401 para senha incorreta', async () => {
    await request(contexto.app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: dadosPessoa.email, senha: 'incorreta' })
      .expect(401);
  });

  it('login rejeita entrada inválida e traduz a mensagem para português', async () => {
    const resposta = await request(contexto.app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'invalido', senha: '' })
      .expect(400);
    expect(resposta.body.message).toEqual(
      expect.arrayContaining(['email deve ser válido', 'senha não deve ser vazio']),
    );
    expect(repository.findOneBy).not.toHaveBeenCalled();
  });

  it.each([
    ['get', '/api/usuarios'],
    ['post', '/api/usuarios'],
  ] as const)(
    '%s %s não existe mais: dados pessoais não são listados nem há cadastro genérico',
    async (metodo, caminho) => {
      await request(contexto.app.getHttpServer())
        [metodo](caminho)
        .auth(contexto.token(), { type: 'bearer' })
        .send({ ...dadosPessoa, perfil: Role.GESTOR })
        .expect(404);
      expect(repository.find).not.toHaveBeenCalled();
      expect(repository.save).not.toHaveBeenCalled();
    },
  );

  it('login inclui no token a versão atual do usuário', async () => {
    repository.findOneBy.mockResolvedValueOnce(
      Object.assign(usuario(), { senha: senhaHash, tokenVersao: 4 }),
    );
    const resposta = await request(contexto.app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: dadosPessoa.email, senha: dadosPessoa.senha })
      .expect(200);
    const payload = await contexto.jwt.verifyAsync(resposta.body.access_token);
    expect(payload.ver).toBe(4);
  });

  it('recusa token emitido antes de uma troca de senha', async () => {
    repository.findOne.mockResolvedValueOnce(Object.assign(usuario(), { tokenVersao: 2 }));
    const tokenAntigo = contexto.jwt.sign({
      sub: ID,
      email: dadosPessoa.email,
      role: Role.CLIENTE,
      ver: 1,
    });
    await request(contexto.app.getHttpServer())
      .get('/api/usuarios/me/foto')
      .auth(tokenAntigo, { type: 'bearer' })
      .expect(401);
  });

  it('recusa token de usuário que não existe mais', async () => {
    repository.findOne.mockResolvedValueOnce(null);
    await request(contexto.app.getHttpServer())
      .get('/api/usuarios/me/foto')
      .auth(contexto.token(), { type: 'bearer' })
      .expect(401);
  });
});
