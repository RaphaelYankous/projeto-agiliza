import type { DataSource } from 'typeorm';
import { Notificacao } from './entities/notificacao.entity.js';
import { NotificacoesService } from './notificacoes.service.js';

function montar() {
  const manager = {
    find: vi.fn(async () => [] as Notificacao[]),
    count: vi.fn(async () => 4),
    update: vi.fn(async () => ({ affected: 4 })),
    create: vi.fn((_entidade: unknown, dados: object) => dados),
    save: vi.fn(async (dados: object) => dados),
  };
  return { service: new NotificacoesService({ manager } as unknown as DataSource), manager };
}

describe('NotificacoesService — leitura e envio em massa', () => {
  it('conta só as não lidas do usuário', async () => {
    const { service, manager } = montar();

    await expect(service.contarNaoLidas('u1')).resolves.toEqual({ total: 4 });
    expect(manager.count).toHaveBeenCalledWith(Notificacao, { where: { usuarioId: 'u1', lida: false } });
  });

  it('marca todas as não lidas do usuário como lidas', async () => {
    const { service, manager } = montar();

    await service.marcarTodasComoLidas('u1');

    expect(manager.update).toHaveBeenCalledWith(Notificacao, { usuarioId: 'u1', lida: false }, { lida: true });
  });

  it('limita a listagem entre 1 e 100 itens', async () => {
    const { service, manager } = montar();

    await service.listar('u1', 500);
    await service.listar('u1', 0);

    expect(manager.find).toHaveBeenNthCalledWith(1, Notificacao, expect.objectContaining({ take: 100 }));
    expect(manager.find).toHaveBeenNthCalledWith(2, Notificacao, expect.objectContaining({ take: 1 }));
  });

  it('cria uma notificação por destinatário, sem repetir nem incluir vazios', async () => {
    const { service, manager } = montar();

    await service.criar(['u1', 'u2', 'u1', null, undefined], 'lembrete', 'Título', 'Mensagem');

    expect(manager.save).toHaveBeenCalledWith([
      { usuarioId: 'u1', tipo: 'lembrete', titulo: 'Título', mensagem: 'Mensagem' },
      { usuarioId: 'u2', tipo: 'lembrete', titulo: 'Título', mensagem: 'Mensagem' },
    ]);
  });

  it('não grava nada sem destinatários', async () => {
    const { service, manager } = montar();

    await service.criar([null], 'lembrete', 'Título', 'Mensagem');

    expect(manager.save).not.toHaveBeenCalled();
  });
});
