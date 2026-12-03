import { NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { Cliente } from '../clientes/entities/cliente.entity.js';
import type { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import type { EstabelecimentosService } from '../estabelecimentos/estabelecimentos.service.js';
import type { Favorito } from './entities/favorito.entity.js';
import { FavoritosService } from './favoritos.service.js';

function montar({ cliente = { id: 'c1' } as Cliente | null, existeEstabelecimento = true, jaFavorito = false } = {}) {
  const favoritos = {
    find: vi.fn(async () => [{ estabelecimentoId: 'e2' }, { estabelecimentoId: 'e1' }] as Favorito[]),
    existsBy: vi.fn(async () => jaFavorito),
    insert: vi.fn(async () => ({})),
    delete: vi.fn(async () => ({ affected: 1 })),
  };
  const clientes = { findOne: vi.fn(async () => cliente) };
  const estabelecimentos = { existsBy: vi.fn(async () => existeEstabelecimento) };
  const estabelecimentosService = {
    resumirPorIds: vi.fn(async (ids: string[]) => ids.map((id) => ({ id }))),
  };
  const service = new FavoritosService(
    favoritos as unknown as Repository<Favorito>,
    clientes as unknown as Repository<Cliente>,
    estabelecimentos as unknown as Repository<Estabelecimento>,
    estabelecimentosService as unknown as EstabelecimentosService,
  );
  return { service, favoritos, estabelecimentosService };
}

describe('FavoritosService', () => {
  it('lista os favoritos do mais recente ao mais antigo, com o resumo de cada estabelecimento', async () => {
    const { service, favoritos, estabelecimentosService } = montar();

    await expect(service.listar('u1')).resolves.toEqual([{ id: 'e2' }, { id: 'e1' }]);
    expect(favoritos.find).toHaveBeenCalledWith({ where: { clienteId: 'c1' }, order: { createdAt: 'DESC' } });
    expect(estabelecimentosService.resumirPorIds).toHaveBeenCalledWith(['e2', 'e1']);
  });

  it('favorita um estabelecimento', async () => {
    const { service, favoritos } = montar();

    await service.adicionar('u1', 'e1');

    expect(favoritos.insert).toHaveBeenCalledWith({ clienteId: 'c1', estabelecimentoId: 'e1' });
  });

  it('não duplica um favorito existente', async () => {
    const { service, favoritos } = montar({ jaFavorito: true });

    await service.adicionar('u1', 'e1');

    expect(favoritos.insert).not.toHaveBeenCalled();
  });

  it('ignora a corrida de dois cliques simultâneos', async () => {
    const { service, favoritos } = montar();
    favoritos.insert.mockRejectedValueOnce(Object.assign(new Error('dup'), { code: 'ER_DUP_ENTRY' }));

    await expect(service.adicionar('u1', 'e1')).resolves.toBeUndefined();
  });

  it('recusa estabelecimento inexistente e usuário sem cliente', async () => {
    await expect(montar({ existeEstabelecimento: false }).service.adicionar('u1', 'x')).rejects.toBeInstanceOf(NotFoundException);
    await expect(montar({ cliente: null }).service.listar('u1')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('remove apenas o favorito do próprio cliente', async () => {
    const { service, favoritos } = montar();

    await service.remover('u1', 'e1');

    expect(favoritos.delete).toHaveBeenCalledWith({ clienteId: 'c1', estabelecimentoId: 'e1' });
  });
});
