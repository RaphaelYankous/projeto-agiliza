import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { FidelidadeService } from '../fidelidade/fidelidade.service.js';
import { Profissional } from '../profissionais/entities/profissional.entity.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { Agendamento, StatusAgendamento } from './entities/agendamento.entity.js';
import { UpdateAgendamentoStatusDto } from './dto/update-agendamento-status.dto.js';

@Injectable()
export class AgendamentosService {
  constructor(
    @InjectRepository(Agendamento)
    private readonly agendamentoRepository: Repository<Agendamento>,
    private readonly dataSource: DataSource,
    private readonly fidelidadeService: FidelidadeService,
  ) {}

  async updateStatus(
    id: string,
    dto: UpdateAgendamentoStatusDto,
  ): Promise<Agendamento> {
    const agendamento = await this.agendamentoRepository.findOne({
      where: { id },
      relations: { profissional: true, servico: true },
    });

    if (!agendamento) {
      throw new NotFoundException(`Agendamento com ID ${id} não encontrado.`);
    }

    const concluindo =
      dto.status === StatusAgendamento.CONCLUIDO &&
      agendamento.status !== StatusAgendamento.CONCLUIDO;

    return this.dataSource.transaction(async (manager) => {
      agendamento.status = dto.status;
      const atualizado = await manager.save(Agendamento, agendamento);

      if (concluindo && agendamento.servico.pontoFidelidade > 0) {
        await this.fidelidadeService.creditarPontosNaTransacao(
          manager,
          agendamento.clienteId,
          agendamento.profissional.estabelecimentoId,
          agendamento.servico.pontoFidelidade,
        );
      }

      return atualizado;
    });
  }
}