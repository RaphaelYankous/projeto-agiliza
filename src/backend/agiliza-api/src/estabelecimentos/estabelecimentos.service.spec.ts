import 'reflect-metadata';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { Model } from 'mongoose';
import type { Repository } from 'typeorm';
import { EstabelecimentosService } from './estabelecimentos.service.js';
import type { Estabelecimento } from './entities/estabelecimento.entity.js';
import type { Servico } from '../servicos/entities/servico.entity.js';
import type { Profissional } from '../profissionais/entities/profissional.entity.js';
import type { AvaliacaoDocument } from '../avaliacoes/schemas/avaliacao.schema.js';
import {
  dadosEstabelecimento,
  estabelecimento,
  ESTABELECIMENTO_ID,
  ID,
} from '../../test/helpers/fixtures.js';
import { repositoryMock } from '../../test/helpers/mocks.js';

function montar() {
  const registro = estabelecimento();
  const repository = repositoryMock(registro);
  repository.existsBy.mockResolvedValue(false);
  const servicoRepository = { find: vi.fn(async () => []) };
  const profissionalRepository = { find: vi.fn(async () => []) };
  const avaliacaoModel = { find: vi.fn(() => ({ exec: async () => [] })) };
  const service = new EstabelecimentosService(
    repository as unknown as Repository<Estabelecimento>,
    servicoRepository as unknown as Repository<Servico>,
    profissionalRepository as unknown as Repository<Profissional>,
    avaliacaoModel as unknown as Model<AvaliacaoDocument>,
  );
  return { service, repository, registro };
}

describe('EstabelecimentosService', () => {
  it('cadastra quando o gestor não tem estabelecimento e retorna o resultado persistido', async () => {
    const { service, repository, registro } = montar();
    repository.save.mockResolvedValueOnce(registro);
    await expect(service.create(dadosEstabelecimento)).resolves.toBe(registro);
    expect(repository.create).toHaveBeenCalledWith(dadosEstabelecimento);
  });

  it('recusa um segundo estabelecimento do mesmo gestor sem gravar', async () => {
    const { service, repository } = montar();
    repository.existsBy.mockResolvedValueOnce(true);
    const erro = await service.create(dadosEstabelecimento).catch((e) => e);
    expect(erro).toBeInstanceOf(ConflictException);
    expect(erro.message).toBe('Você já possui um estabelecimento cadastrado.');
    expect(repository.existsBy).toHaveBeenCalledWith({ gestorId: ID });
    expect(repository.save).not.toHaveBeenCalled();
  });

  function erroDuplicidade(indice: string) {
    return Object.assign(new Error('Duplicate entry'), {
      code: 'ER_DUP_ENTRY',
      sqlMessage: `Duplicate entry 'x' for key 'estabelecimentos.${indice}'`,
    });
  }

  it('traduz a duplicidade de gestor_id que passou da checagem', async () => {
    const { service, repository } = montar();
    repository.save.mockRejectedValueOnce(erroDuplicidade('IDX_estabelecimentos_gestor_id'));
    const erro = await service.create(dadosEstabelecimento).catch((e) => e);
    expect(erro).toBeInstanceOf(ConflictException);
    expect(erro.message).toBe('Você já possui um estabelecimento cadastrado.');
  });

  it.each([
    ['IDX_estabelecimentos_cnpj', 'Este CNPJ já está cadastrado.'],
    ['IDX_estabelecimentos_email', 'Este e-mail já está cadastrado.'],
  ])('traduz a duplicidade de %s no cadastro e na edição', async (indice, mensagem) => {
    const { service, repository } = montar();
    repository.save.mockRejectedValueOnce(erroDuplicidade(indice));
    const noCadastro = await service.create(dadosEstabelecimento).catch((e) => e);
    repository.save.mockRejectedValueOnce(erroDuplicidade(indice));
    const naEdicao = await service.update(ESTABELECIMENTO_ID, ID, { cnpj: '1' }).catch((e) => e);
    for (const erro of [noCadastro, naEdicao]) {
      expect(erro).toBeInstanceOf(ConflictException);
      expect(erro.message).toBe(mensagem);
    }
  });

  it('grava o CNPJ em maiúsculas no cadastro e na edição', async () => {
    const { service, repository, registro } = montar();
    await service.create({ ...dadosEstabelecimento, cnpj: '12abc34501de35' });
    expect(repository.create).toHaveBeenCalledWith({
      ...dadosEstabelecimento,
      cnpj: '12ABC34501DE35',
    });
    await service.update(ESTABELECIMENTO_ID, ID, { cnpj: '12abc34501de35' });
    expect(registro.cnpj).toBe('12ABC34501DE35');
  });

  it.each(['18:00', '17:59'])(
    'recusa cadastro com fechamento %s e abertura 18:00 sem gravar',
    async (horarioFechamento) => {
      const { service, repository } = montar();
      const erro = await service
        .create({ ...dadosEstabelecimento, horarioAbertura: '18:00', horarioFechamento })
        .catch((e) => e);
      expect(erro).toBeInstanceOf(BadRequestException);
      expect(erro.message).toBe('O fechamento deve ser depois da abertura.');
      expect(repository.save).not.toHaveBeenCalled();
    },
  );

  it('recusa edição só da abertura quando ela não fica antes do fechamento salvo', async () => {
    const { service, repository, registro } = montar();
    Object.assign(registro, { horarioAbertura: '09:00:00', horarioFechamento: '18:00:00' });
    const erro = await service
      .update(ESTABELECIMENTO_ID, ID, { horarioAbertura: '18:00' })
      .catch((e) => e);
    expect(erro).toBeInstanceOf(BadRequestException);
    expect(erro.message).toBe('O fechamento deve ser depois da abertura.');
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('aceita edição só do fechamento depois da abertura salva', async () => {
    const { service, repository, registro } = montar();
    Object.assign(registro, { horarioAbertura: '09:00:00', horarioFechamento: '18:00:00' });
    await service.update(ESTABELECIMENTO_ID, ID, { horarioFechamento: '09:01' });
    expect(repository.save).toHaveBeenCalledWith(
      expect.objectContaining({ horarioFechamento: '09:01' }),
    );
  });

  it('lista estabelecimentos e aceita catálogo vazio', async () => {
    const { service, repository, registro } = montar();
    await expect(service.findAll()).resolves.toEqual([registro]);
    repository.find.mockResolvedValueOnce([]);
    await expect(service.findAll()).resolves.toEqual([]);
  });

  it('devolve o estabelecimento do gestor logado', async () => {
    const { service, repository, registro } = montar();
    await expect(service.findMeu(ID)).resolves.toBe(registro);
    expect(repository.findOne).toHaveBeenCalledWith({ where: { gestorId: ID } });
  });

  it('responde 404 quando o gestor logado não tem estabelecimento', async () => {
    const { service, repository } = montar();
    repository.findOne.mockResolvedValueOnce(null);
    await expect(service.findMeu(ID)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('filtra pelo gestor informado', async () => {
    const { service, repository } = montar();
    await service.findByGestorId(ID);
    expect(repository.find).toHaveBeenCalledWith({ where: { gestorId: ID } });
  });

  it('busca pelo ID e preserva campos na atualização parcial', async () => {
    const { service, repository } = montar();
    const resultado = await service.update(ESTABELECIMENTO_ID, ID, {
      telefone: '3133334444',
    });
    expect(resultado).toMatchObject({ ...dadosEstabelecimento, telefone: '3133334444' });
    expect(repository.findOne).toHaveBeenCalledWith({ where: { id: ESTABELECIMENTO_ID } });
  });

  it('ignora o gestorId enviado no corpo da atualização', async () => {
    const { service, registro } = montar();
    await service.update(ESTABELECIMENTO_ID, ID, { gestorId: 'outro-gestor' });
    expect(registro.gestorId).toBe(ID);
  });

  it.each(['findOne', 'update', 'remove'] as const)(
    '%s rejeita recurso ausente sem gravar',
    async (metodo) => {
      const { service, repository } = montar();
      repository.findOne.mockResolvedValueOnce(null);
      const chamada = {
        findOne: () => service.findOne(ESTABELECIMENTO_ID),
        update: () => service.update(ESTABELECIMENTO_ID, ID, {}),
        remove: () => service.remove(ESTABELECIMENTO_ID, ID),
      }[metodo];
      await expect(chamada()).rejects.toBeInstanceOf(NotFoundException);
      expect(repository.save).not.toHaveBeenCalled();
      expect(repository.remove).not.toHaveBeenCalled();
    },
  );

  it('remove o registro encontrado', async () => {
    const { service, repository, registro } = montar();
    await expect(service.remove(ESTABELECIMENTO_ID, ID)).resolves.toBeUndefined();
    expect(repository.remove).toHaveBeenCalledWith(registro);
  });

  it('responde 409 quando o banco recusa a remoção por haver profissionais ou histórico', async () => {
    const { service, repository } = montar();
    repository.remove.mockRejectedValueOnce({ code: 'ER_ROW_IS_REFERENCED_2' });
    await expect(service.remove(ESTABELECIMENTO_ID, ID)).rejects.toMatchObject({ status: 409 });
  });
  it('recusa atualização de estabelecimento de outro gestor', async () => {
    const { service, repository } = montar();
    await expect(
      service.update(ESTABELECIMENTO_ID, 'gestor-de-outro', { telefone: '3133334444' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('recusa remoção de estabelecimento de outro gestor', async () => {
    const { service, repository } = montar();
    await expect(service.remove(ESTABELECIMENTO_ID, 'gestor-de-outro')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(repository.remove).not.toHaveBeenCalled();
  });

  it('propaga falhas de persistência sem classificá-las como 404', async () => {
    const { service, repository } = montar();
    const erro = new Error('Banco indisponível');
    repository.save.mockRejectedValueOnce(erro);
    await expect(service.create(dadosEstabelecimento)).rejects.toBe(erro);
  });

  describe('foto principal', () => {
    const PNG = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), Buffer.alloc(16)]);
    const arquivoPng = { buffer: PNG, mimetype: 'image/png', size: PNG.length };

    it('grava a foto e a data de atualização do estabelecimento do gestor', async () => {
      const { service, repository } = montar();
      const resultado = await service.atualizarFoto(ESTABELECIMENTO_ID, ID, arquivoPng);
      expect(repository.update).toHaveBeenCalledWith(
        { id: ESTABELECIMENTO_ID },
        { fotoPerfil: PNG, fotoAtualizadaEm: resultado.fotoAtualizadaEm },
      );
      expect(resultado.fotoAtualizadaEm).toBeInstanceOf(Date);
    });

    it('recusa a foto de estabelecimento de outro gestor sem gravar', async () => {
      const { service, repository } = montar();
      await expect(
        service.atualizarFoto(ESTABELECIMENTO_ID, 'gestor-de-outro', arquivoPng),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(repository.update).not.toHaveBeenCalled();
    });

    it.each([
      ['sem arquivo', undefined, 'Selecione uma foto.'],
      ['acima de 2 MB', { ...arquivoPng, size: 2 * 1024 * 1024 + 1 }, 'A foto deve ter no máximo 2 MB.'],
      ['com tipo declarado diferente do conteúdo', { ...arquivoPng, mimetype: 'image/jpeg' }, 'A foto deve ser um arquivo JPG, PNG ou WebP válido.'],
      ['que não é imagem', { buffer: Buffer.from('texto'), mimetype: 'image/png', size: 5 }, 'A foto deve ser um arquivo JPG, PNG ou WebP válido.'],
    ])('recusa foto %s sem gravar', async (_caso, arquivo, mensagem) => {
      const { service, repository } = montar();
      const chamada = service.atualizarFoto(ESTABELECIMENTO_ID, ID, arquivo);
      await expect(chamada).rejects.toBeInstanceOf(BadRequestException);
      await expect(chamada).rejects.toThrow(mensagem);
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('devolve o conteúdo e o tipo da foto lendo só a coluna da foto', async () => {
      const { service, repository, registro } = montar();
      repository.findOne.mockResolvedValueOnce(Object.assign(registro, { fotoPerfil: PNG }));
      await expect(service.foto(ESTABELECIMENTO_ID)).resolves.toEqual({
        conteudo: PNG,
        tipo: 'image/png',
      });
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: ESTABELECIMENTO_ID },
        select: { id: true, fotoPerfil: true },
      });
    });

    it.each([
      ['o estabelecimento não existe', null],
      ['o estabelecimento não tem foto', { id: ESTABELECIMENTO_ID, fotoPerfil: null }],
    ])('responde 404 quando %s', async (_caso, encontrado) => {
      const { service, repository } = montar();
      repository.findOne.mockResolvedValueOnce(encontrado as never);
      await expect(service.foto(ESTABELECIMENTO_ID)).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
