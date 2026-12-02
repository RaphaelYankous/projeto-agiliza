import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Avaliacao, AvaliacaoSchema } from './schemas/avaliacao.schema.js';
import { Agendamento } from '../agendamentos/entities/agendamento.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { AvaliacoesClienteController } from './avaliacoes-cliente.controller.js';
import { AvaliacoesClienteService } from './avaliacoes-cliente.service.js';
import { AvaliacaoVinculo, AvaliacaoVinculoSchema } from './schemas/avaliacao-vinculo.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Avaliacao.name, schema: AvaliacaoSchema },
      { name: AvaliacaoVinculo.name, schema: AvaliacaoVinculoSchema },
    ]),
    TypeOrmModule.forFeature([Agendamento, Cliente]),
  ],
  controllers: [AvaliacoesClienteController],
  providers: [AvaliacoesClienteService],
  exports: [AvaliacoesClienteService],
})
export class AvaliacoesModule {}
