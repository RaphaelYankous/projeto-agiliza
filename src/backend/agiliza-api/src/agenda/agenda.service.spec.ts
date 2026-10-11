import 'reflect-metadata';
import { NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { AgendasService } from './agenda.service.js';
import { DisponibilidadeProfissional } from './entities/disponibilidade-profissional.entity.js';
import { BloqueioAgenda } from './entities/bloqueio-agenda.entity.js';
import { Agendamento, StatusAgendamento } from '../agendamentos/entities/agendamento.entity.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { repositoryMock } from '../../test/helpers/mocks.js';
import { ID } from '../../test/helpers/fixtures.js';

const data = '2030-10-21';
function montar() {
  const disponibilidade = repositoryMock(
    Object.assign(new DisponibilidadeProfissional(), {
      id: ID,
      profissionalId: ID,
      diaSemana: 1,
      horaInicio: '09:00',
      horaFim: '11:00',
      ativo: true,
    }),
  );
  const bloqueio = repositoryMock(
    Object.assign(new BloqueioAgenda(), { id: ID, profissionalId: ID, data }),
  );
  bloqueio.find.mockResolvedValue([]);
  const query = {
    where: vi.fn().mockReturnThis(),
    andWhere: vi.fn().mockReturnThis(),
    getMany: vi.fn(async (): Promise<Agendamento[]> => []),
  };
  const agendamento = { createQueryBuilder: vi.fn(() => query) };
  const servico = repositoryMock(Object.assign(new Servico(), { id: ID, duracao: 40 }));
  const service = new AgendasService(
    disponibilidade as unknown as Repository<DisponibilidadeProfissional>,
    bloqueio as unknown as Repository<BloqueioAgenda>,
    agendamento as unknown as Repository<Agendamento>,
    servico as unknown as Repository<Servico>,
  );
  return { service, disponibilidade, bloqueio, servico, query };
}

describe('AgendasService — disponibilidades e bloqueios', () => {
  it('vincula a disponibilidade ao profissional informado', async () => {
    const { service, disponibilidade } = montar();
    const dto = { diaSemana: 1, horaInicio: '09:00', horaFim: '11:00' };
    await expect(service.createDisponibilidade(ID, dto)).resolves.toMatchObject({
      ...dto,
      profissionalId: ID,
    });
    expect(disponibilidade.create).toHaveBeenCalledWith({ ...dto, profissionalId: ID });
  });

  it('ordena as disponibilidades por dia e início', async () => {
    const { service, disponibilidade } = montar();
    await service.findDisponibilidadesByProfissional(ID);
    expect(disponibilidade.find).toHaveBeenCalledWith({
      where: { profissionalId: ID },
      order: { diaSemana: 'ASC', horaInicio: 'ASC' },
    });
  });

  it('desativa uma disponibilidade preservando os horários', async () => {
    const { service } = montar();
    await expect(service.updateDisponibilidade(ID, { ativo: false })).resolves.toMatchObject({
      ativo: false,
      horaInicio: '09:00',
      horaFim: '11:00',
    });
  });

  it('não salva disponibilidade inexistente', async () => {
    const { service, disponibilidade } = montar();
    disponibilidade.findOneBy.mockResolvedValueOnce(null);
    await expect(service.updateDisponibilidade(ID, { ativo: false })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(disponibilidade.save).not.toHaveBeenCalled();
  });

  it('remove disponibilidade existente', async () => {
    const { service, disponibilidade } = montar();
    await expect(service.removeDisponibilidade(ID)).resolves.toBeUndefined();
    expect(disponibilidade.delete).toHaveBeenCalledWith(ID);
  });

  it('retorna 404 quando nenhuma disponibilidade foi excluída', async () => {
    const { service, disponibilidade } = montar();
    disponibilidade.delete.mockResolvedValueOnce({ affected: 0 });
    await expect(service.removeDisponibilidade(ID)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('cadastra bloqueio de dia inteiro sem horários', async () => {
    const { service, bloqueio } = montar();
    await expect(service.createBloqueio(ID, { data })).resolves.toMatchObject({
      data,
      profissionalId: ID,
    });
    expect(bloqueio.create).toHaveBeenCalledWith({ data, profissionalId: ID });
  });

  it('lista bloqueios por data', async () => {
    const { service, bloqueio } = montar();
    await expect(service.findBloqueiosByProfissional(ID)).resolves.toEqual([]);
    expect(bloqueio.find).toHaveBeenCalledWith({
      where: { profissionalId: ID },
      order: { data: 'ASC' },
    });
  });

  it('remove bloqueio existente', async () => {
    const { service, bloqueio } = montar();
    await expect(service.removeBloqueio(ID)).resolves.toBeUndefined();
    expect(bloqueio.delete).toHaveBeenCalledWith(ID);
  });

  it('retorna 404 quando nenhum bloqueio foi excluído', async () => {
    const { service, bloqueio } = montar();
    bloqueio.delete.mockResolvedValueOnce({ affected: 0 });
    await expect(service.removeBloqueio(ID)).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('AgendasService — horários disponíveis', () => {
  it('divide a janela pela duração e inclui atendimento que termina exatamente no limite', async () => {
    const { service, disponibilidade, query } = montar();
    await expect(service.getHorariosDisponiveis(ID, data, ID)).resolves.toEqual([
      '09:00',
      '09:40',
      '10:20',
    ]);
    expect(disponibilidade.find).toHaveBeenCalledWith({
      where: { profissionalId: ID, diaSemana: 1, ativo: true },
    });
    expect(query.andWhere).toHaveBeenCalledWith('a.status != :cancelado', {
      cancelado: StatusAgendamento.CANCELADO,
    });
  });

  it('retorna [] sem disponibilidade e não consulta agendamentos', async () => {
    const { service, disponibilidade, query } = montar();
    disponibilidade.find.mockResolvedValueOnce([]);
    await expect(service.getHorariosDisponiveis(ID, data, ID)).resolves.toEqual([]);
    expect(query.getMany).not.toHaveBeenCalled();
  });

  it('retorna 404 para serviço inexistente', async () => {
    const { service, servico } = montar();
    servico.findOneBy.mockResolvedValueOnce(null);
    await expect(service.getHorariosDisponiveis(ID, data, ID)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it.each([
    { duracao: 50, horarios: ['09:00', '09:50'] },
    { duracao: 121, horarios: [] },
  ])('descarta sobra insuficiente com duração $duracao', async ({ duracao, horarios }) => {
    const { service, servico } = montar();
    servico.findOneBy.mockResolvedValueOnce(Object.assign(new Servico(), { duracao }));
    await expect(service.getHorariosDisponiveis(ID, data, ID)).resolves.toEqual(horarios);
  });

  it('aceita horários com segundos e múltiplas janelas', async () => {
    const { service, disponibilidade } = montar();
    disponibilidade.find.mockResolvedValueOnce([
      Object.assign(new DisponibilidadeProfissional(), {
        horaInicio: '09:00:00',
        horaFim: '09:40:00',
      }),
      Object.assign(new DisponibilidadeProfissional(), { horaInicio: '14:00', horaFim: '14:40' }),
    ]);
    await expect(service.getHorariosDisponiveis(ID, data, ID)).resolves.toEqual(['09:00', '14:00']);
  });

  it('bloqueio de dia inteiro remove todos os horários', async () => {
    const { service, bloqueio } = montar();
    bloqueio.find.mockResolvedValueOnce([
      Object.assign(new BloqueioAgenda(), { horaInicio: null, horaFim: null }),
    ]);
    await expect(service.getHorariosDisponiveis(ID, data, ID)).resolves.toEqual([]);
  });

  it('bloqueio parcial remove sobreposições, mas preserva intervalos adjacentes', async () => {
    const { service, bloqueio } = montar();
    bloqueio.find.mockResolvedValueOnce([
      Object.assign(new BloqueioAgenda(), { horaInicio: '09:40', horaFim: '10:20' }),
    ]);
    await expect(service.getHorariosDisponiveis(ID, data, ID)).resolves.toEqual(['09:00', '10:20']);
  });

  it('remove horários ocupados por um atendimento que atravessa vários slots', async () => {
    const { service, query } = montar();
    query.getMany.mockResolvedValueOnce([
      Object.assign(new Agendamento(), {
        dataHoraInicio: new Date(`${data}T09:30:00`),
        dataHoraFim: new Date(`${data}T10:10:00`),
      }),
    ]);
    await expect(service.getHorariosDisponiveis(ID, data, ID)).resolves.toEqual(['10:20']);
  });
});
