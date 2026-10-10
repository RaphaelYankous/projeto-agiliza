import 'reflect-metadata';
import { ServicosController } from './servicos.controller.js';
import type { ServicosService } from './servicos.service.js';
import type { CreateServicoDto } from './dto/create-servico.dto.js';
import type { UpdateServicoDto } from './dto/update-servico.dto.js';

const ESTABELECIMENTO_ID = 'a1b2c3d4-0000-0000-0000-000000000000';

const dtoBase: CreateServicoDto = {
  nome: 'Corte Degradê Navalhado',
  preco: 4500,
  descricao: 'Corte moderno com acabamento navalhado e toalha quente.',
  duracao: 40,
  pontoFidelidade: 10,
} as CreateServicoDto;

function montarController() {
  const servicoSalvo = { id: 'serv-1', ...dtoBase, estabelecimentoId: ESTABELECIMENTO_ID };

  const servicosService = {
    create: vi.fn(async () => servicoSalvo),
    findAllByEstabelecimento: vi.fn(async () => [servicoSalvo]),
    findOne: vi.fn(async () => servicoSalvo),
    update: vi.fn(async (id: string, dto: UpdateServicoDto) => ({ id, ...dto })),
    remove: vi.fn(async () => undefined),
  };

  const controller = new ServicosController(servicosService as unknown as ServicosService);

  return { controller, servicosService };
}

describe('ServicosController.create', () => {
  it('vincula o estabelecimento da rota ao DTO antes de salvar', async () => {
    const { controller, servicosService } = montarController();

    // cópia porque o controller preenche estabelecimentoId no próprio DTO
    await controller.create(ESTABELECIMENTO_ID, { ...dtoBase });

    expect(servicosService.create).toHaveBeenCalledWith(
      expect.objectContaining({
        ...dtoBase,
        estabelecimentoId: ESTABELECIMENTO_ID,
      }),
    );
  });

  it('sobrescreve um estabelecimentoId enviado indevidamente no corpo', async () => {
    const { controller, servicosService } = montarController();
    const dto = { ...dtoBase, estabelecimentoId: 'outro-estabelecimento' } as CreateServicoDto;

    await controller.create(ESTABELECIMENTO_ID, dto);

    expect(servicosService.create).toHaveBeenCalledWith(
      expect.objectContaining({ estabelecimentoId: ESTABELECIMENTO_ID }),
    );
  });
});

describe('ServicosController.findAll', () => {
  it('lista os serviços do estabelecimento da rota', async () => {
    const { controller, servicosService } = montarController();

    const resultado = await controller.findAll(ESTABELECIMENTO_ID);

    expect(servicosService.findAllByEstabelecimento).toHaveBeenCalledWith(ESTABELECIMENTO_ID);
    expect(resultado).toHaveLength(1);
  });
});

describe('ServicosController.findOne', () => {
  it('recupera o serviço pelo id', async () => {
    const { controller, servicosService } = montarController();

    const resultado = await controller.findOne('serv-1');

    expect(servicosService.findOne).toHaveBeenCalledWith('serv-1');
    expect(resultado).toEqual(expect.objectContaining({ id: 'serv-1' }));
  });
});

describe('ServicosController.update', () => {
  it('atualiza o serviço repassando id e dados do DTO', async () => {
    const { controller, servicosService } = montarController();
    const dto: UpdateServicoDto = { nome: 'Barba Terapia', preco: 3000 };

    const resultado = await controller.update(ESTABELECIMENTO_ID, 'serv-1', dto);

    expect(servicosService.update).toHaveBeenCalledWith('serv-1', dto);
    expect(resultado).toEqual(expect.objectContaining({ id: 'serv-1', nome: 'Barba Terapia' }));
  });
});

describe('ServicosController.remove', () => {
  it('remove o serviço pelo id', async () => {
    const { controller, servicosService } = montarController();

    await expect(controller.remove(ESTABELECIMENTO_ID, 'serv-1')).resolves.toBeUndefined();
    expect(servicosService.remove).toHaveBeenCalledWith('serv-1');
  });
});
