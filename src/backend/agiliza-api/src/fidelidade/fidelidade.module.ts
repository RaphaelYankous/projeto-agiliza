import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EstabelecimentosModule } from '../estabelecimentos/estabelecimentos.module.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { ClienteEstabelecimento } from './entities/cliente-estabelecimento.entity.js';
import { PremioFidelidade } from './entities/premio-fidelidade.entity.js';
import { FidelidadeService } from './fidelidade.service.js';
import { PremiosController } from './premios.controller.js';
import { PremiosService } from './premios.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ClienteEstabelecimento, PremioFidelidade, Servico]),
    EstabelecimentosModule,
  ],
  controllers: [PremiosController],
  providers: [FidelidadeService, PremiosService],
  exports: [FidelidadeService],
})
export class FidelidadeModule {}
