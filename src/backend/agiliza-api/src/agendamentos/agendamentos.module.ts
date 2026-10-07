import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FidelidadeModule } from '../fidelidade/fidelidade.module.js';
import { Profissional } from '../profissionais/entities/profissional.entity.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { AgendamentosController } from './agendamentos.controller.js';
import { AgendamentosService } from './agendamentos.service.js';
import { Agendamento } from './entities/agendamento.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Agendamento, Profissional, Servico]),
    FidelidadeModule,
  ],
  controllers: [AgendamentosController],
  providers: [AgendamentosService],
})
export class AgendamentosModule {}
