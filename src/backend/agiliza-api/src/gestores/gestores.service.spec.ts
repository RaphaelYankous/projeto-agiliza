import 'reflect-metadata';
import { ConflictException, NotFoundException } from '@nestjs/common';
import bcrypt from 'bcrypt';
import type { DataSource, Repository } from 'typeorm';
import { GestoresService } from './gestores.service.js';
import { Gestor } from './entities/gestor.entity.js';
import { Usuario, Role } from '../usuarios/entities/usuario.entity.js';
import { gestor, dadosPessoa, ID } from '../../test/helpers/fixtures.js';
import { repositoryMock } from '../../test/helpers/mocks.js';

vi.mock('bcrypt', () => ({
  default: {
    hash: vi.fn(async () => 'hash-seguro'),
    compare: vi.fn(async (senha: string) => senha === 'SenhaAtual1'),
  },
}));

function montar() {
  const registro = gestor();
  const gestorRepository = repositoryMock(registro);
  const usuarioRepository = repositoryMock(registro.usuario);
  const manager = {
    create: vi.fn((_entidade: unknown, dados: object) => ({ ...dados })),
    save: vi.fn(async (_entidade: unknown, dados: object) => ({ id: ID, ...dados })),
    findOneByOrFail: vi.fn(async () => registro.usuario),
    findOneOrFail: vi.fn(async () => registro),
  };
  const estabelecimentos = { existsBy: vi.fn(async () => false) };
  const transaction = vi.fn(async (callback: (value: typeof manager) => Promise<unknown>) =>
    callback(manager),
  );
  const service = new GestoresService(
    gestorRepository as unknown as Repository<Gestor>,
    usuarioRepository as unknown as Repository<Usuario>,
    { transaction, getRepository: () => estabelecimentos } as unknown as DataSource,
  );
  return {
    service,
    gestorRepository,
    usuarioRepository,
    manager,
    transaction,
    registro,
    estabelecimentos,
  };
}

describe('GestoresService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('cria usuário e gestor na mesma transação com perfil gestor e hash', async () => {
    const { service, manager, transaction } = montar();
    await service.create(dadosPessoa);
    expect(transaction).toHaveBeenCalledTimes(1);
    expect(bcrypt.hash).toHaveBeenCalledWith(dadosPessoa.senha, 10);
    expect(manager.create).toHaveBeenCalledWith(Usuario, {
      ...dadosPessoa,
      cpf: '52998224725',
      perfil: Role.GESTOR,
      senha: 'hash-seguro',
      fotoPerfil: null,
    });
    expect(manager.create).toHaveBeenCalledWith(Gestor, expect.objectContaining({ usuarioId: ID }));
    expect(manager.save).toHaveBeenCalledTimes(2);
  });

  it('grava a foto enviada no usuário do gestor', async () => {
    const { service, manager } = montar();
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]);
    await service.create(dadosPessoa, { buffer: png, mimetype: 'image/png', size: png.length });
    expect(manager.create).toHaveBeenCalledWith(
      Usuario,
      expect.objectContaining({ fotoPerfil: png }),
    );
  });

  it('recusa foto inválida sem abrir a transação', async () => {
    const { service, transaction } = montar();
    await expect(
      service.create(dadosPessoa, { buffer: Buffer.from('texto'), mimetype: 'image/png', size: 5 }),
    ).rejects.toMatchObject({ status: 400 });
    expect(transaction).not.toHaveBeenCalled();
  });

  it('consulta o gestor pelo usuarioId', async () => {
    const { service, gestorRepository, registro } = montar();
    await expect(service.findOne(ID)).resolves.toBe(registro);
    expect(gestorRepository.findOne).toHaveBeenCalledWith({
      where: { usuarioId: ID },
      relations: { usuario: true },
    });
  });

  it.each(['findOne', 'update', 'remove'] as const)('%s rejeita gestor ausente', async (metodo) => {
    const { service, gestorRepository, transaction, usuarioRepository } = montar();
    gestorRepository.findOne.mockResolvedValueOnce(null);
    await expect(service[metodo](ID, {})).rejects.toBeInstanceOf(NotFoundException);
    expect(transaction).not.toHaveBeenCalled();
    expect(usuarioRepository.delete).not.toHaveBeenCalled();
  });

  it('atualiza o usuário vinculado preservando a senha omitida', async () => {
    const { service, manager, registro } = montar();
    await service.update(ID, { nome: 'Maria' });
    expect(manager.findOneByOrFail).toHaveBeenCalledWith(Usuario, { id: ID, perfil: Role.GESTOR });
    expect(manager.save).toHaveBeenCalledWith(
      Usuario,
      expect.objectContaining({
        nome: 'Maria',
        senha: 'hash-armazenado',
        email: dadosPessoa.email,
      }),
    );
    expect(registro.usuario.nome).toBe('Maria');
    expect(bcrypt.hash).not.toHaveBeenCalled();
  });

  it('gera novo hash ao atualizar a senha e encerra as outras sessões', async () => {
    const { service, manager } = montar();
    await service.update(ID, { senha: 'NovaSenha123', senhaAtual: 'SenhaAtual1' });
    expect(bcrypt.compare).toHaveBeenCalledWith('SenhaAtual1', 'hash-armazenado');
    expect(bcrypt.hash).toHaveBeenCalledWith('NovaSenha123', 10);
    expect(manager.save).toHaveBeenCalledWith(
      Usuario,
      expect.objectContaining({ senha: 'hash-seguro', tokenVersao: 1 }),
    );
  });

  it('recusa trocar a senha com a senha atual errada', async () => {
    const { service, manager } = montar();
    await expect(
      service.update(ID, { senha: 'NovaSenha123', senhaAtual: 'errada' }),
    ).rejects.toThrow('Senha atual incorreta.');
    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('grava o CPF sem máscara e não copia a senha atual para o usuário', async () => {
    const { service, manager } = montar();
    await service.update(ID, { cpf: '529.982.247-25' });
    const [, salvo] = manager.save.mock.calls[0] as [unknown, Record<string, unknown>];
    expect(salvo.cpf).toBe('52998224725');
    expect(salvo).not.toHaveProperty('senhaAtual');
  });

  it.each(['create', 'update'] as const)('%s traduz duplicidade para 409', async (metodo) => {
    const { service, transaction } = montar();
    transaction.mockRejectedValueOnce({ code: 'ER_DUP_ENTRY' });
    const resultado =
      metodo === 'create'
        ? service.create(dadosPessoa)
        : service.update(ID, { email: dadosPessoa.email });
    await expect(resultado).rejects.toBeInstanceOf(ConflictException);
  });

  it.each(['create', 'update'] as const)(
    '%s propaga falha inesperada da transação',
    async (metodo) => {
      const { service, transaction } = montar();
      const erro = new Error('Falha na transação');
      transaction.mockRejectedValueOnce(erro);
      const resultado =
        metodo === 'create' ? service.create(dadosPessoa) : service.update(ID, { nome: 'Maria' });
      await expect(resultado).rejects.toBe(erro);
    },
  );

  it('remove o usuário vinculado, permitindo cascata no banco', async () => {
    const { service, usuarioRepository } = montar();
    await expect(service.remove(ID)).resolves.toBeUndefined();
    expect(usuarioRepository.delete).toHaveBeenCalledWith(ID);
  });

  it('recusa com 409 excluir gestor que ainda tem estabelecimento', async () => {
    const { service, usuarioRepository, estabelecimentos } = montar();
    estabelecimentos.existsBy.mockResolvedValueOnce(true);
    await expect(service.remove(ID)).rejects.toBeInstanceOf(ConflictException);
    expect(estabelecimentos.existsBy).toHaveBeenCalledWith({ gestorId: ID });
    expect(usuarioRepository.delete).not.toHaveBeenCalled();
  });
});
