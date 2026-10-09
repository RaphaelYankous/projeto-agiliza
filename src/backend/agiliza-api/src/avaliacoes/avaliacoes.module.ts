import { Module } from '@nestjs/common';
import { AvaliacoesService } from './avaliacoes.service.js';
import { AvaliacoesController } from './avaliacoes.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Avaliacao, AvaliacaoSchema } from './schemas/avaliacao.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Avaliacao.name, schema: AvaliacaoSchema },
    ]),
  ],
  controllers: [AvaliacoesController],
  providers: [AvaliacoesService],
  exports: [AvaliacoesService], // <-- Exportar o serviço
})
export class AvaliacoesModule {}