import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Avaliacao, AvaliacaoSchema } from '../avaliacoes/schemas/avaliacao.schema.js';
import { Profissional } from '../profissionais/entities/profissional.entity.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { EstabelecimentosController } from './estabelecimentos.controller.js';
import { EstabelecimentosService } from './estabelecimentos.service.js';
import { Estabelecimento } from './entities/estabelecimento.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Estabelecimento, Servico, Profissional]),
    MongooseModule.forFeature([{ name: Avaliacao.name, schema: AvaliacaoSchema }]),
  ],
  controllers: [EstabelecimentosController],
  providers: [EstabelecimentosService],
  exports: [EstabelecimentosService],
})
export class EstabelecimentosModule {}
