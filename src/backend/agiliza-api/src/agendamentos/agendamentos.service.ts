import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, LessThan, MoreThan, Not } from 'typeorm';
import { BloqueioAgenda } from '../agenda/entities/bloqueio-agenda.entity.js';
import { DisponibilidadeProfissional } from '../agenda/entities/disponibilidade-profissional.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Profissional } from '../profissionais/entities/profissional.entity.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { CreateAgendamentoDto } from './dto/create-agendamento.dto.js';
import { Agendamento, StatusAgendamento } from './entities/agendamento.entity.js';

const MS_POR_MINUTO = 60_000;

// "09:30:00" -> 570 (minutos desde a meia-noite)
function horarioParaMinutos(horario: string): number {
  const [horas, minutos] = horario.split(':').map(Number);
  return horas * 60 + minutos;
}

function minutosDoDia(data: Date): number {
  return data.getHours() * 60 + data.getMinutes();
}

// Date -> "2030-10-21" (dia no horário local, o mesmo formato da coluna date dos bloqueios)
function dataLocal(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

@Injectable()
export class AgendamentosService {
  constructor(private readonly dataSource: DataSource) {}

  // Cancelar não apaga a linha: o histórico fica guardado e, como o create ignora agendamentos
  // CANCELADOS ao procurar conflito, o horário volta a ficar livre para outros clientes.
  async cancel(usuarioId: string, id: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction('READ COMMITTED');

    try {
      const manager = queryRunner.manager;

      // Trava o agendamento: dois cancelamentos ao mesmo tempo não passam juntos pela
      // checagem de status. Precisa ser a primeira consulta da transação.
      const agendamento = await manager.findOne(Agendamento, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
        loadEagerRelations: false,
      });
      if (!agendamento) {
        throw new NotFoundException(`Agendamento com ID ${id} não encontrado.`);
      }

      const cliente = await manager.findOne(Cliente, {
        where: { usuarioId },
        loadEagerRelations: false,
      });
      if (!cliente) {
        throw new NotFoundException('Cliente não encontrado.');
      }

      if (agendamento.clienteId !== cliente.id) {
        throw new ForbiddenException('Você só pode cancelar os seus próprios agendamentos.');
      }

      if (agendamento.status === StatusAgendamento.CANCELADO) {
        throw new ConflictException('O agendamento já foi cancelado.');
      }
      if (agendamento.status === StatusAgendamento.CONCLUIDO) {
        throw new ConflictException('Não é possível cancelar um agendamento concluído.');
      }

      agendamento.status = StatusAgendamento.CANCELADO;
      await manager.save(agendamento);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async create(usuarioId: string, dto: CreateAgendamentoDto): Promise<Agendamento> {
    const inicio = new Date(dto.dataHoraInicio);

    if (inicio.getTime() <= Date.now()) {
      throw new BadRequestException('O horário do agendamento deve estar no futuro.');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    // READ COMMITTED: cada consulta enxerga o que outras transações já confirmaram. No padrão
    // do MySQL (REPEATABLE READ) o segundo cliente não veria o agendamento recém-criado.
    await queryRunner.startTransaction('READ COMMITTED');

    try {
      const manager = queryRunner.manager;

      // Trava a linha do profissional: dois clientes não conseguem reservar o mesmo horário
      // ao mesmo tempo. O segundo espera o primeiro terminar e então enxerga o conflito.
      // Precisa ser a primeira consulta da transação, antes de qualquer leitura comum.
      const profissional = await manager.findOne(Profissional, {
        where: { id: dto.profissionalId },
        lock: { mode: 'pessimistic_write' },
        loadEagerRelations: false,
      });
      if (!profissional) {
        throw new NotFoundException(`Profissional com ID ${dto.profissionalId} não encontrado.`);
      }

      const cliente = await manager.findOne(Cliente, {
        where: { usuarioId },
        loadEagerRelations: false,
      });
      if (!cliente) {
        throw new NotFoundException('Cliente não encontrado.');
      }

      const servico = await manager.findOne(Servico, { where: { id: dto.servicoId } });
      if (!servico) {
        throw new NotFoundException(`Serviço com ID ${dto.servicoId} não encontrado.`);
      }

      if (servico.estabelecimentoId !== profissional.estabelecimentoId) {
        throw new BadRequestException(
          'O serviço e o profissional precisam ser do mesmo estabelecimento.',
        );
      }

      const estabelecimento = await manager.findOneOrFail(Estabelecimento, {
        where: { id: profissional.estabelecimentoId },
      });

      const fim = new Date(inicio.getTime() + servico.duracao * MS_POR_MINUTO);

      const mesmoDia = inicio.toDateString() === fim.toDateString();
      const cabeNoExpediente =
        mesmoDia &&
        minutosDoDia(inicio) >= horarioParaMinutos(estabelecimento.horarioAbertura) &&
        minutosDoDia(fim) <= horarioParaMinutos(estabelecimento.horarioFechamento);
      if (!cabeNoExpediente) {
        throw new BadRequestException(
          'O atendimento precisa caber no horário de funcionamento do estabelecimento.',
        );
      }

      // Agenda do profissional: precisa haver uma disponibilidade ativa do dia da semana que
      // cubra o atendimento inteiro, e nenhum bloqueio pode atravessar o horário.
      const inicioMin = minutosDoDia(inicio);
      const fimMin = minutosDoDia(fim);

      const disponibilidades = await manager.find(DisponibilidadeProfissional, {
        where: { profissionalId: profissional.id, diaSemana: inicio.getDay(), ativo: true },
      });
      const dentroDaDisponibilidade = disponibilidades.some(
        (d) =>
          inicioMin >= horarioParaMinutos(d.horaInicio) && fimMin <= horarioParaMinutos(d.horaFim),
      );
      if (!dentroDaDisponibilidade) {
        throw new BadRequestException(
          'O profissional não atende neste horário. Escolha um horário dentro da agenda dele.',
        );
      }

      const bloqueios = await manager.find(BloqueioAgenda, {
        where: { profissionalId: profissional.id, data: dataLocal(inicio) },
      });
      // Bloqueio sem horário vale para o dia inteiro.
      const bloqueado = bloqueios.some(
        (b) =>
          !b.horaInicio ||
          !b.horaFim ||
          (inicioMin < horarioParaMinutos(b.horaFim) && fimMin > horarioParaMinutos(b.horaInicio)),
      );
      if (bloqueado) {
        throw new BadRequestException('O profissional está com a agenda bloqueada neste horário.');
      }

      // Agendamento cancelado não bloqueia o horário.
      const horarioOcupado = await manager.exists(Agendamento, {
        where: {
          profissionalId: profissional.id,
          status: Not(StatusAgendamento.CANCELADO),
          dataHoraInicio: LessThan(fim),
          dataHoraFim: MoreThan(inicio),
        },
      });
      if (horarioOcupado) {
        throw new ConflictException('O horário selecionado não está mais disponível.');
      }

      const agendamento = manager.create(Agendamento, {
        clienteId: cliente.id,
        profissionalId: profissional.id,
        servicoId: servico.id,
        status: StatusAgendamento.PENDENTE,
        dataHoraInicio: inicio,
        dataHoraFim: fim,
      });
      const salvo = await manager.save(agendamento);

      await queryRunner.commitTransaction();
      return salvo;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
