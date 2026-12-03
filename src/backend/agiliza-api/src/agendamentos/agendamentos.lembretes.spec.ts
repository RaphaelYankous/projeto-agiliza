import 'reflect-metadata';
import type { DataSource } from 'typeorm';
import type { AvaliacoesClienteService } from '../avaliacoes/avaliacoes-cliente.service.js';
import type { EmailService } from '../email/email.service.js';
import type { FidelidadeService } from '../fidelidade/fidelidade.service.js';
import type { NotificacoesService } from '../notificacoes/notificacoes.service.js';
import { agendamentosMock } from '../../test/helpers/agendamentos.js';
import { AgendamentosService } from './agendamentos.service.js';
import { Agendamento, StatusAgendamento } from './entities/agendamento.entity.js';

const AGORA = new Date('2030-10-20T10:00:00');

function pendente(id: string, inicio: string, criadoEm: string) {
  return Object.assign(new Agendamento(), {
    id,
    clienteId: 'c1',
    profissionalId: 'p1',
    servicoId: 's1',
    status: StatusAgendamento.PENDENTE,
    dataHoraInicio: new Date(inicio),
    dataHoraFim: new Date(new Date(inicio).getTime() + 3_600_000),
    createdAt: new Date(criadoEm),
    lembreteEnviadoEm: null,
  });
}

function montar(candidatos: Agendamento[]) {
  const mocks = agendamentosMock();
  mocks.manager.find.mockImplementation(async (entidade: Function) => (entidade === Agendamento ? candidatos : []) as never);
  const update = vi.fn(async () => ({ affected: 1 }));
  Object.assign(mocks.manager, { update });
  const email = { ...mocks.email, enviarLembreteAgendamento: vi.fn(async () => true) };
  const notificacoes = { criar: vi.fn(async () => undefined), criarParaAgendamento: vi.fn() };
  const service = new AgendamentosService(
    mocks.dataSource as unknown as DataSource,
    email as unknown as EmailService,
    {} as FidelidadeService,
    notificacoes as unknown as NotificacoesService,
    {} as AvaliacoesClienteService,
  );
  return { service, update, email, notificacoes, manager: mocks.manager };
}

describe('AgendamentosService.enviarLembretes', () => {
  it('envia e-mail e notificação ao cliente e marca o lembrete como enviado', async () => {
    const { service, update, email, notificacoes } = montar([
      pendente('a1', '2030-10-21T09:00:00', '2030-10-15T08:00:00'),
    ]);

    await expect(service.enviarLembretes(AGORA)).resolves.toBe(1);

    expect(update).toHaveBeenCalledWith(
      Agendamento,
      expect.objectContaining({ id: 'a1' }),
      { lembreteEnviadoEm: AGORA },
    );
    expect(email.enviarLembreteAgendamento).toHaveBeenCalledTimes(1);
    expect(notificacoes.criar).toHaveBeenCalledWith(
      [expect.any(String)],
      'lembrete',
      'Lembrete do seu horário',
      expect.stringContaining('Corte'),
    );
  });

  it('não reenvia quando outra execução já marcou o lembrete', async () => {
    const { service, update, email } = montar([pendente('a1', '2030-10-21T09:00:00', '2030-10-15T08:00:00')]);
    update.mockResolvedValueOnce({ affected: 0 });

    await expect(service.enviarLembretes(AGORA)).resolves.toBe(0);
    expect(email.enviarLembreteAgendamento).not.toHaveBeenCalled();
  });

  it('marca sem enviar quando o agendamento foi feito em cima da hora', async () => {
    const { service, update, email } = montar([pendente('a1', '2030-10-20T12:00:00', '2030-10-20T10:00:00')]);

    await expect(service.enviarLembretes(AGORA)).resolves.toBe(0);
    expect(update).toHaveBeenCalledTimes(1);
    expect(email.enviarLembreteAgendamento).not.toHaveBeenCalled();
  });
});
