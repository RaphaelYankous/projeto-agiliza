import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Agendamento } from './entities/agendamento.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Agendamento])],
})
export class AgendamentosModule {}
