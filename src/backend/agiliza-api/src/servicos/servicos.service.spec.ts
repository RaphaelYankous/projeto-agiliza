import 'reflect-metadata';
import { NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { ServicosService } from './servicos.service.js';
import type { Servico } from './entities/servico.entity.js';
import type { CreateServicoDto } from './dto/create-servico.dto.js';
import type { UpdateServicoDto } from './dto/update-servico.dto.js';

const ESTABELECIMENTO_ID = 'a1b2c3d4-0000-0000-0000-000000000000';

const dtoBase: CreateServicoDto = {
  nome: 'Corte Degradê Navalhado',
  preco: 4500,
  descricao: 'Corte moderno com acabamento navalhado e toalha quente.',
  duracao: 40,
  pontoFidelidade: 10,
  estabelecimentoId: ESTABELECIMENTO_ID,
};

const servicoPadrao = {
  id: 'serv-1',
  ...dtoBase,
  createdAt: new Date('2030-01-01T10:00:00'),
  updatedAt: new Date('2030-01-01T10:00:00'),
} as Servico;

function montarServicosService(
  opcoes: {
    servico?: Servico | null;
    servicos?: Servico[];
    erroNoSave?: boolean;
  } = {},
) {
  const servicoEncontrado = 'servico' in opcoes ? (opcoes.servico ?? null) : servicoPadrao;

  const servicoRepository = {
    create: vi.fn((dados: Partial<Servico>) => ({ ...dados })),
    save: vi.fn(async (dados: Partial<Servico>) => {
      if (opcoes.erroNoSave) throw new Error('falha no banco');
      return { ...dados } as Servico;
    }),
    find: vi.fn(async () => opcoes.servicos ?? [servicoPadrao]),
    // Uma cópia por chamada: o update usa Object.assign e mutaria o objeto
    // compartilhado, vazando estado entre os testes.
    findOne: vi.fn(async () => (servicoEncontrado ? { ...servicoEncontrado } : null)),
    remove: vi.fn(async () => undefined),
  };

  const service = new ServicosService(servicoRepository as unknown as Repository<Servico>);

  return { service, servicoRepository };
}

describe('ServicosService.create', () => {
  it('cria a entidade com os dados do DTO e persiste', async () => {
    const { service, servicoRepository } = montarServicosService();

    const resultado = await service.create(dtoBase);

    expect(servicoRepository.create).toHaveBeenCalledWith(dtoBase);
    expect(servicoRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ nome: dtoBase.nome, preco: 4500 }),
    );
    expect(resultado).toEqual(expect.objectContaining({ nome: dtoBase.nome }));
  });

  it('mantém o estabelecimento vinculado ao serviço', async () => {
    const { service, servicoRepository } = montarServicosService();

    await service.create(dtoBase);

    expect(servicoRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ estabelecimentoId: ESTABELECIMENTO_ID }),
    );
  });

  it('propaga o erro do banco quando o save falha', async () => {
    const { service } = montarServicosService({ erroNoSave: true });

    await expect(service.create(dtoBase)).rejects.toThrow('falha no banco');
  });
});

describe('ServicosService.findAllByEstabelecimento', () => {
  it('lista apenas os serviços do estabelecimento informado', async () => {
    const { service, servicoRepository } = montarServicosService();

    const resultado = await service.findAllByEstabelecimento(ESTABELECIMENTO_ID);

    expect(servicoRepository.find).toHaveBeenCalledWith({
      where: { estabelecimentoId: ESTABELECIMENTO_ID },
    });
    expect(resultado).toHaveLength(1);
    expect(resultado[0].estabelecimentoId).toBe(ESTABELECIMENTO_ID);
  });

  it('retorna lista vazia quando o estabelecimento não tem serviços', async () => {
    const { service } = montarServicosService({ servicos: [] });

    await expect(service.findAllByEstabelecimento(ESTABELECIMENTO_ID)).resolves.toEqual([]);
  });
});

describe('ServicosService.findOne', () => {
  it('retorna o serviço pelo id', async () => {
    const { service, servicoRepository } = montarServicosService();

    const resultado = await service.findOne('serv-1');

    expect(servicoRepository.findOne).toHaveBeenCalledWith({ where: { id: 'serv-1' } });
    expect(resultado.id).toBe('serv-1');
  });

  it('retorna 404 quando o serviço não existe', async () => {
    const { service } = montarServicosService({ servico: null });

    await expect(service.findOne('inexistente')).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.findOne('inexistente')).rejects.toThrow(
      'Serviço com ID inexistente não encontrado.',
    );
  });
});

describe('ServicosService.update', () => {
  it('atualiza apenas os campos enviados no DTO', async () => {
    const { service, servicoRepository } = montarServicosService();
    const dto: UpdateServicoDto = { nome: 'Barba Terapia', preco: 3000 };

    await service.update('serv-1', dto);

    expect(servicoRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'serv-1',
        nome: 'Barba Terapia',
        preco: 3000,
        // campos não enviados são preservados
        duracao: dtoBase.duracao,
        descricao: dtoBase.descricao,
        estabelecimentoId: ESTABELECIMENTO_ID,
      }),
    );
  });

  it('retorna o serviço atualizado', async () => {
    const { service } = montarServicosService();

    const resultado = await service.update('serv-1', { duracao: 60 });

    expect(resultado).toEqual(expect.objectContaining({ id: 'serv-1', duracao: 60 }));
  });

  it('retorna 404 e não salva quando o serviço não existe', async () => {
    const { service, servicoRepository } = montarServicosService({ servico: null });

    await expect(service.update('inexistente', { nome: 'Barba Terapia' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(servicoRepository.save).not.toHaveBeenCalled();
  });
});

describe('ServicosService.remove', () => {
  it('remove o serviço encontrado', async () => {
    const { service, servicoRepository } = montarServicosService();

    await expect(service.remove('serv-1')).resolves.toBeUndefined();
    expect(servicoRepository.remove).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'serv-1' }),
    );
  });

  it('retorna 404 e não remove quando o serviço não existe', async () => {
    const { service, servicoRepository } = montarServicosService({ servico: null });

    await expect(service.remove('inexistente')).rejects.toBeInstanceOf(NotFoundException);
    expect(servicoRepository.remove).not.toHaveBeenCalled();
  });
});
