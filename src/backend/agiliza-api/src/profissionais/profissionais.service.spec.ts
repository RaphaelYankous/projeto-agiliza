import 'reflect-metadata';
import { NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { ProfissionaisService } from './profissionais.service.js';
import type { Profissional } from './entities/profissional.entity.js';
import { profissional, ESTABELECIMENTO_ID, ID } from '../../test/helpers/fixtures.js';
import { repositoryMock } from '../../test/helpers/mocks.js';

function montar() {
  const registro = profissional();
  const repository = repositoryMock(registro);
  const estabelecimentos = repositoryMock({
    id: ESTABELECIMENTO_ID,
    nome: 'Barbearia Clássica',
  } as Estabelecimento);
  const service = new ProfissionaisService(
    repository as unknown as Repository<Profissional>,
    estabelecimentos as unknown as Repository<Estabelecimento>,
  );
  return { service, repository, estabelecimentos, registro };
}

describe('ProfissionaisService', () => {
  it('cadastra o vínculo entre usuário e estabelecimento', async () => {
    const { service, repository, estabelecimentos, registro } = montar();
    const dto = { usuarioId: ID, estabelecimentoId: ESTABELECIMENTO_ID };
    repository.save.mockResolvedValueOnce(registro);
    await expect(service.create(dto)).resolves.toBe(registro);
    expect(estabelecimentos.existsBy).toHaveBeenCalledWith({ id: ESTABELECIMENTO_ID });
    expect(repository.create).toHaveBeenCalledWith(dto);
  });

  it('rejeita estabelecimento inexistente sem gravar o vínculo', async () => {
    const { service, repository, estabelecimentos } = montar();
    estabelecimentos.existsBy.mockResolvedValueOnce(false);
    await expect(
      service.create({ usuarioId: ID, estabelecimentoId: 'estabelecimento-inexistente' }),
    ).rejects.toMatchObject({ status: 404 });
    expect(repository.create).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('lista apenas profissionais do estabelecimento e retorna [] sem resultados', async () => {
    const { service, repository, registro } = montar();
    await expect(service.findAllByEstabelecimento(ESTABELECIMENTO_ID)).resolves.toEqual([registro]);
    expect(repository.find).toHaveBeenCalledWith({
      where: { estabelecimentoId: ESTABELECIMENTO_ID },
    });
    repository.find.mockResolvedValueOnce([]);
    await expect(service.findAllByEstabelecimento(ESTABELECIMENTO_ID)).resolves.toEqual([]);
  });

  it('atualiza parcialmente sem apagar o usuário vinculado', async () => {
    const { service } = montar();
    await expect(
      service.update(ID, { estabelecimentoId: 'outro-estabelecimento' }),
    ).resolves.toMatchObject({ usuarioId: ID, estabelecimentoId: 'outro-estabelecimento' });
  });

  it.each(['findOne', 'update', 'remove'] as const)(
    '%s rejeita profissional ausente',
    async (metodo) => {
      const { service, repository } = montar();
      repository.findOne.mockResolvedValueOnce(null);
      await expect(service[metodo](ID, {})).rejects.toBeInstanceOf(NotFoundException);
      expect(repository.save).not.toHaveBeenCalled();
      expect(repository.remove).not.toHaveBeenCalled();
    },
  );

  it('remove o profissional encontrado', async () => {
    const { service, repository, registro } = montar();
    await expect(service.remove(ID)).resolves.toBeUndefined();
    expect(repository.remove).toHaveBeenCalledWith(registro);
  });

  it('propaga restrições de exclusão do banco', async () => {
    const { service, repository } = montar();
    const erro = new Error('Profissional possui agendamentos');
    repository.remove.mockRejectedValueOnce(erro);
    await expect(service.remove(ID)).rejects.toBe(erro);
  });
});
