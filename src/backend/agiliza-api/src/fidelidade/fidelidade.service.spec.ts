import { BadRequestException } from '@nestjs/common';
import { FidelidadeService } from './fidelidade.service.js';
import { ClienteEstabelecimento } from './entities/cliente-estabelecimento.entity.js';

function createService(existing?: ClienteEstabelecimento) {
  const repository = {
    findOne: vi.fn(),
  };
  const manager = {
    findOne: vi.fn().mockResolvedValue(existing),
    create: vi.fn((_, data) => data),
    save: vi.fn((_, data) => Promise.resolve(data)),
  };
  const dataSource = {
    transaction: vi.fn((operation) => operation(manager)),
  };

  return {
    service: new FidelidadeService(repository as never, dataSource as never),
    manager,
  };
}

describe('FidelidadeService', () => {
  it('cria o saldo ao creditar pontos pela primeira vez', async () => {
    const { service, manager } = createService();

    const result = await service.creditarPontos('cliente-1', 'salao-1', 10);

    expect(manager.create).toHaveBeenCalledWith(ClienteEstabelecimento, {
      clienteId: 'cliente-1',
      estabelecimentoId: 'salao-1',
      pontos: 10,
    });
    expect(result.pontos).toBe(10);
  });

  it('acumula pontos no saldo existente', async () => {
    const existing = {
      clienteId: 'cliente-1',
      estabelecimentoId: 'salao-1',
      pontos: 10,
    } as ClienteEstabelecimento;
    const { service } = createService(existing);

    const result = await service.creditarPontos('cliente-1', 'salao-1', 5);

    expect(result.pontos).toBe(15);
  });

  it('rejeita uma quantidade inválida de pontos', async () => {
    const { service } = createService();

    await expect(
      service.creditarPontos('cliente-1', 'salao-1', 0),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});