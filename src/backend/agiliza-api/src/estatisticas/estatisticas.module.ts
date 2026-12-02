import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Avaliacao, AvaliacaoSchema } from '../avaliacoes/schemas/avaliacao.schema.js';
import { EstatisticasController } from './estatisticas.controller.js';
import { EstatisticasService } from './estatisticas.service.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Avaliacao.name, schema: AvaliacaoSchema }])],
  controllers: [EstatisticasController],
  providers: [EstatisticasService],
})
export class EstatisticasModule {}
