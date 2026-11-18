import 'reflect-metadata';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { EstabelecimentosService } from '../estabelecimentos/estabelecimentos.service.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import type { Servico } from '../servicos/entities/servico.entity.js';
import { PremioFidelidade } from './entities/premio-fidelidade.entity.js';
import { PremiosService } from './premios.service.js';

const GESTOR_ID = 'gestor-1';
const ESTABELECIMENTO_ID = 'estabelecimento-1';

function premio(dados: Partial<PremioFidelidade> = {}) {
  return Object.assign(new PremioFidelidade(), {
    id: 'premio-1',
    estabelecimentoId: ESTABELECIMENTO_ID,
    servicoId: 'servico-1',
    desconto: 50,
    pontosNecessarios: 200,
    ...dados,
  });
}

function montar({ fidelidade = true } = {}) {
  const existente = premio();
  const premioRepository = {
    find: vi.fn().mockResolvedValue([existente]),
    findOneBy: vi.fn(async (criterio: Partial<PremioFidelidade>) =>
      criterio.id ? existente : null,
    ),
    findOneOrFail: vi.fn().mockResolvedValue(existente),
    create: vi.fn((dados: Partial<PremioFidelidade>) => premio({ id: undefined, ...dados })),
    save: vi.fn(async (dados: PremioFidelidade) => ({ ...dados, id: dados.id ?? 'premio-novo' })),
    remove: vi.fn(async (dados: PremioFidelidade) => dados),
  };
  const servicoRepository = { existsBy: vi.fn().mockResolvedValue(true) };
  const estabelecimentoDoGestor = Object.assign(new Estabelecimento(), {
    id: ESTABELECIMENTO_ID,
    gestorId: GESTOR_ID,
    fidelidade,
  });
  const estabelecimentosService = {
    findMeu: vi.fn().mockResolvedValue(estabelecimentoDoGestor),
    findOne: vi.fn().mockResolvedValue(estabelecimentoDoGestor),
  };
  const service = new PremiosService(
    premioRepository as unknown as Repository<PremioFidelidade>,
    servicoRepository as unknown as Repository<Servico>,
    estabelecimentosService as unknown as EstabelecimentosService,
  );
  return { service, existente, premioRepository, servicoRepository, estabelecimentosService };
}

const dto = { servicoId: 'servico-2', desconto: 30, pontosNecessarios: 100 };

describe('PremiosService', () => {
  describe('listarDoEstabelecimento', () => {
    it('lista os prêmios do estabelecimento com a fidelidade ligada, na mesma ordem da lista do gestor', async () => {
      const { service, premioRepository, estabelecimentosService, existente } = montar();

      await expect(service.listarDoEstabelecimento(ESTABELECIMENTO_ID)).resolves.toEqual([existente]);
      expect(estabelecimentosService.findOne).toHaveBeenCalledWith(ESTABELECIMENTO_ID);
      expect(premioRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { estabelecimentoId: ESTABELECIMENTO_ID },
          relations: { servico: true },
          select: expect.objectContaining({ servico: { id: true, nome: true } }),
          order: { pontosNecessarios: 'ASC', servico: { nome: 'ASC' } },
        }),
      );
    });

    it('propaga o 404 do estabelecimento inexistente', async () => {
      const { service, estabelecimentosService, premioRepository } = montar();
      estabelecimentosService.findOne.mockRejectedValueOnce(new NotFoundException());

      await expect(service.listarDoEstabelecimento('inexistente')).rejects.toBeInstanceOf(NotFoundException);
      expect(premioRepository.find).not.toHaveBeenCalled();
    });

    it('responde 404 quando a fidelidade do estabelecimento está desligada', async () => {
      const { service, premioRepository } = montar({ fidelidade: false });

      await expect(service.listarDoEstabelecimento(ESTABELECIMENTO_ID)).rejects.toThrow(
        new NotFoundException('Este estabelecimento não participa do programa de fidelidade.'),
      );
      expect(premioRepository.find).not.toHaveBeenCalled();
    });
  });

  describe('listar', () => {
    it('lista os prêmios do estabelecimento do gestor, pelos pontos e depois pelo nome do serviço', async () => {
      const { service, premioRepository, estabelecimentosService, existente } = montar();

      await expect(service.listar(GESTOR_ID)).resolves.toEqual([existente]);
      expect(estabelecimentosService.findMeu).toHaveBeenCalledWith(GESTOR_ID);
      expect(premioRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { estabelecimentoId: ESTABELECIMENTO_ID },
          relations: { servico: true },
          select: expect.objectContaining({ servico: { id: true, nome: true } }),
          order: { pontosNecessarios: 'ASC', servico: { nome: 'ASC' } },
        }),
      );
    });

    it('propaga o 404 do gestor sem estabelecimento', async () => {
      const { service, estabelecimentosService, premioRepository } = montar();
      estabelecimentosService.findMeu.mockRejectedValueOnce(new NotFoundException());

      await expect(service.listar(GESTOR_ID)).rejects.toBeInstanceOf(NotFoundException);
      expect(premioRepository.find).not.toHaveBeenCalled();
    });
  });

  describe('criar', () => {
    it('grava o prêmio no estabelecimento do gestor e devolve com o serviço', async () => {
      const { service, premioRepository, servicoRepository, existente } = montar();

      await expect(service.criar(GESTOR_ID, dto)).resolves.toBe(existente);
      expect(servicoRepository.existsBy).toHaveBeenCalledWith({
        id: 'servico-2',
        estabelecimentoId: ESTABELECIMENTO_ID,
      });
      expect(premioRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ ...dto, estabelecimentoId: ESTABELECIMENTO_ID }),
      );
      expect(premioRepository.findOneOrFail).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'premio-novo' }, relations: { servico: true } }),
      );
    });

    it('aceita outro prêmio para o mesmo serviço com desconto diferente', async () => {
      const { service, premioRepository } = montar();

      await service.criar(GESTOR_ID, { ...dto, servicoId: 'servico-1', desconto: 100 });

      expect(premioRepository.findOneBy).toHaveBeenCalledWith({
        estabelecimentoId: ESTABELECIMENTO_ID,
        servicoId: 'servico-1',
        desconto: 100,
      });
      expect(premioRepository.save).toHaveBeenCalled();
    });

    it('recusa com 409 o mesmo serviço e desconto de outro prêmio', async () => {
      const { service, premioRepository, existente } = montar();
      premioRepository.findOneBy.mockResolvedValueOnce(existente);

      await expect(
        service.criar(GESTOR_ID, { ...dto, servicoId: 'servico-1', desconto: 50 }),
      ).rejects.toThrow(new ConflictException('Já existe um prêmio com este desconto para este serviço.'));
      expect(premioRepository.save).not.toHaveBeenCalled();
    });

    it('traduz a chave duplicada do banco para 409', async () => {
      const { service, premioRepository } = montar();
      premioRepository.save.mockRejectedValueOnce(Object.assign(new Error('dup'), { code: 'ER_DUP_ENTRY' }));

      await expect(service.criar(GESTOR_ID, dto)).rejects.toBeInstanceOf(ConflictException);
    });

    it('propaga outros erros do banco', async () => {
      const { service, premioRepository } = montar();
      premioRepository.save.mockRejectedValueOnce(new Error('banco fora do ar'));

      await expect(service.criar(GESTOR_ID, dto)).rejects.toThrow('banco fora do ar');
    });

    it('recusa com 400 um serviço que não é do estabelecimento', async () => {
      const { service, servicoRepository, premioRepository } = montar();
      servicoRepository.existsBy.mockResolvedValueOnce(false);

      await expect(service.criar(GESTOR_ID, dto)).rejects.toBeInstanceOf(BadRequestException);
      expect(premioRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('atualizar', () => {
    it('altera só os campos enviados', async () => {
      const { service, premioRepository, servicoRepository } = montar();

      await service.atualizar(GESTOR_ID, 'premio-1', { pontosNecessarios: 300 });

      expect(servicoRepository.existsBy).not.toHaveBeenCalled();
      expect(premioRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ servicoId: 'servico-1', desconto: 50, pontosNecessarios: 300 }),
      );
    });

    it('aceita salvar o próprio prêmio sem mudar serviço e desconto', async () => {
      const { service, premioRepository, existente } = montar();
      premioRepository.findOneBy.mockResolvedValueOnce(existente).mockResolvedValueOnce(existente);

      await expect(
        service.atualizar(GESTOR_ID, 'premio-1', { desconto: 50, pontosNecessarios: 250 }),
      ).resolves.toBe(existente);
    });

    it('confere o serviço novo e recusa com 400 se for de outro estabelecimento', async () => {
      const { service, servicoRepository, premioRepository } = montar();
      servicoRepository.existsBy.mockResolvedValueOnce(false);

      await expect(
        service.atualizar(GESTOR_ID, 'premio-1', { servicoId: 'servico-de-outro' }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(premioRepository.save).not.toHaveBeenCalled();
    });

    it('recusa com 409 quando outro prêmio já tem o serviço e o desconto', async () => {
      const { service, premioRepository, existente } = montar();
      premioRepository.findOneBy
        .mockResolvedValueOnce(existente)
        .mockResolvedValueOnce(premio({ id: 'premio-2', desconto: 100 }));

      await expect(
        service.atualizar(GESTOR_ID, 'premio-1', { desconto: 100 }),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(premioRepository.save).not.toHaveBeenCalled();
    });

    it('responde 404 para prêmio inexistente', async () => {
      const { service, premioRepository } = montar();
      premioRepository.findOneBy.mockResolvedValueOnce(null);

      await expect(service.atualizar(GESTOR_ID, 'nao-existe', dto)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('responde 403 para prêmio de outro estabelecimento', async () => {
      const { service, premioRepository } = montar();
      premioRepository.findOneBy.mockResolvedValueOnce(premio({ estabelecimentoId: 'outro' }));

      await expect(service.atualizar(GESTOR_ID, 'premio-1', dto)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
      expect(premioRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('remover', () => {
    it('exclui o prêmio do estabelecimento', async () => {
      const { service, premioRepository, existente } = montar();

      await service.remover(GESTOR_ID, 'premio-1');

      expect(premioRepository.remove).toHaveBeenCalledWith(existente);
    });

    it('responde 403 para prêmio de outro estabelecimento', async () => {
      const { service, premioRepository } = montar();
      premioRepository.findOneBy.mockResolvedValueOnce(premio({ estabelecimentoId: 'outro' }));

      await expect(service.remover(GESTOR_ID, 'premio-1')).rejects.toBeInstanceOf(ForbiddenException);
      expect(premioRepository.remove).not.toHaveBeenCalled();
    });

    it('responde 404 para prêmio inexistente', async () => {
      const { service, premioRepository } = montar();
      premioRepository.findOneBy.mockResolvedValueOnce(null);

      await expect(service.remover(GESTOR_ID, 'nao-existe')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  it('funciona com a fidelidade do estabelecimento desligada', async () => {
    const { service, premioRepository } = montar({ fidelidade: false });

    await service.listar(GESTOR_ID);
    await service.criar(GESTOR_ID, dto);
    await service.atualizar(GESTOR_ID, 'premio-1', { pontosNecessarios: 300 });
    await service.remover(GESTOR_ID, 'premio-1');

    expect(premioRepository.find).toHaveBeenCalled();
    expect(premioRepository.save).toHaveBeenCalledTimes(2);
    expect(premioRepository.remove).toHaveBeenCalled();
  });
});
