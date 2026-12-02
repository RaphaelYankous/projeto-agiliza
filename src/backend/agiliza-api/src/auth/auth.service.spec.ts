import 'reflect-metadata';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import type { Repository } from 'typeorm';
import bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';
import type { UsuariosService } from '../usuarios/usuarios.service.js';
import type { EmailService } from '../email/email.service.js';
import type { TokenRedefinicaoSenha } from './entities/token-redefinicao-senha.entity.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import { dadosPessoa, usuario, ID } from '../../test/helpers/fixtures.js';

const { compararSenha } = vi.hoisted(() => ({ compararSenha: vi.fn(async () => true) }));
vi.mock('bcrypt', () => ({
  default: { compare: compararSenha, hash: vi.fn(async () => 'novo-hash') },
}));

type RegistroToken = Partial<TokenRedefinicaoSenha> | null;

function tokenValido(): RegistroToken {
  return {
    id: 'token-1',
    usuarioId: ID,
    utilizadoEm: null,
    expiraEm: new Date(Date.now() + 60_000),
  };
}

function montar() {
  const usuarios = {
    findByEmail: vi.fn(async (): Promise<ReturnType<typeof usuario> | null> => usuario()),
    atualizarSenha: vi.fn(async () => undefined),
  };
  const jwt = { signAsync: vi.fn(async () => 'jwt-assinado') };
  const config = { get: vi.fn(() => 'https://agiliza.app') };
  const email = {
    enviarRecuperacaoSenha: vi.fn(async (_dados: { linkRedefinicao: string }) => true),
  };
  const tokens = {
    create: vi.fn((dados: object) => dados),
    save: vi.fn(async (dados: { tokenHash: string }) => dados),
    findOne: vi.fn(async (): Promise<RegistroToken> => tokenValido()),
    update: vi.fn(async () => ({ affected: 1 })),
  };
  const service = new AuthService(
    usuarios as unknown as UsuariosService,
    jwt as unknown as JwtService,
    config as unknown as ConfigService,
    email as unknown as EmailService,
    tokens as unknown as Repository<TokenRedefinicaoSenha>,
  );
  return { service, usuarios, jwt, email, tokens };
}

describe('AuthService.login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    compararSenha.mockReset().mockResolvedValue(true);
  });

  it('gera apenas access_token com identidade, perfil e versão do usuário', async () => {
    const { service, usuarios, jwt } = montar();
    usuarios.findByEmail.mockResolvedValueOnce(Object.assign(usuario(), { tokenVersao: 2 }));
    await expect(service.login(dadosPessoa.email, dadosPessoa.senha)).resolves.toEqual({
      access_token: 'jwt-assinado',
    });
    expect(usuarios.findByEmail).toHaveBeenCalledWith(dadosPessoa.email);
    expect(bcrypt.compare).toHaveBeenCalledWith(dadosPessoa.senha, 'hash-armazenado');
    expect(jwt.signAsync).toHaveBeenCalledWith({
      sub: ID,
      email: dadosPessoa.email,
      role: Role.CLIENTE,
      ver: 2,
    });
  });

  it('roda o bcrypt mesmo quando o email não existe, sem gerar token', async () => {
    const { service, usuarios, jwt } = montar();
    usuarios.findByEmail.mockResolvedValueOnce(null);
    await expect(service.login('ausente@example.com', 'senha')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(bcrypt.compare).toHaveBeenCalledTimes(1);
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('não gera token para senha incorreta', async () => {
    const { service, jwt } = montar();
    compararSenha.mockResolvedValueOnce(false);
    await expect(service.login(dadosPessoa.email, 'incorreta')).rejects.toThrow(
      'Email ou senha inválidos.',
    );
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('propaga falha ao assinar o token', async () => {
    const { service, jwt } = montar();
    const erro = new Error('Falha no JWT');
    jwt.signAsync.mockRejectedValueOnce(erro);
    await expect(service.login(dadosPessoa.email, dadosPessoa.senha)).rejects.toBe(erro);
  });
});

describe('AuthService.solicitarRecuperacaoSenha', () => {
  beforeEach(() => vi.clearAllMocks());

  it('responde igual para email inexistente, sem gerar token nem enviar email', async () => {
    const { service, usuarios, tokens, email } = montar();
    usuarios.findByEmail.mockResolvedValueOnce(null);
    const resposta = await service.solicitarRecuperacaoSenha('ausente@example.com');
    expect(resposta.message).toMatch(/Se o e-mail informado estiver cadastrado/);
    expect(tokens.save).not.toHaveBeenCalled();
    expect(email.enviarRecuperacaoSenha).not.toHaveBeenCalled();
  });

  it('encerra os pedidos anteriores e envia link com token novo, guardando só o hash', async () => {
    const { service, tokens, email } = montar();
    await service.solicitarRecuperacaoSenha(dadosPessoa.email);

    expect(tokens.update).toHaveBeenCalledWith(expect.objectContaining({ usuarioId: ID }), {
      utilizadoEm: expect.any(Date),
    });
    const [salvo] = tokens.save.mock.calls[0];
    const [{ linkRedefinicao }] = email.enviarRecuperacaoSenha.mock.calls[0];
    const tokenClaro = new URL(linkRedefinicao).searchParams.get('token');
    expect(linkRedefinicao.startsWith('https://agiliza.app/redefinir-senha?token=')).toBe(true);
    expect(tokenClaro).toMatch(/^[a-f0-9]{64}$/);
    expect(salvo.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(salvo.tokenHash).not.toBe(tokenClaro);
  });

  it('não falha a requisição se o envio do email falhar', async () => {
    const { service, email } = montar();
    email.enviarRecuperacaoSenha.mockRejectedValueOnce(new Error('SendGrid fora do ar'));
    await expect(service.solicitarRecuperacaoSenha(dadosPessoa.email)).resolves.toHaveProperty(
      'message',
    );
  });
});

describe('AuthService.redefinirSenha', () => {
  beforeEach(() => vi.clearAllMocks());

  it('marca o token como usado de forma condicional e troca a senha', async () => {
    const { service, tokens, usuarios } = montar();
    await expect(service.redefinirSenha('token-claro', 'NovaSenha123')).resolves.toEqual({
      message: 'Senha redefinida com sucesso.',
    });
    expect(tokens.update).toHaveBeenCalledWith(expect.objectContaining({ id: 'token-1' }), {
      utilizadoEm: expect.any(Date),
    });
    expect(usuarios.atualizarSenha).toHaveBeenCalledWith(ID, 'novo-hash');
  });

  it('recusa quando outra requisição usou o token primeiro', async () => {
    const { service, tokens, usuarios } = montar();
    tokens.update.mockResolvedValueOnce({ affected: 0 });
    await expect(service.redefinirSenha('token-claro', 'NovaSenha123')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(usuarios.atualizarSenha).not.toHaveBeenCalled();
  });

  it.each<[string, RegistroToken]>([
    ['inexistente', null],
    ['já usado', { ...tokenValido(), utilizadoEm: new Date() }],
    ['expirado', { ...tokenValido(), expiraEm: new Date(Date.now() - 1) }],
  ])('recusa token %s sem tocar na senha', async (_caso, registro) => {
    const { service, tokens, usuarios } = montar();
    tokens.findOne.mockResolvedValueOnce(registro);
    await expect(service.redefinirSenha('token-claro', 'NovaSenha123')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(tokens.update).not.toHaveBeenCalled();
    expect(usuarios.atualizarSenha).not.toHaveBeenCalled();
  });
});
