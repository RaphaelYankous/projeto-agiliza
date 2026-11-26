import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmailModule } from '../email/email.module.js';
import { EstabelecimentosModule } from '../estabelecimentos/estabelecimentos.module.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { ClienteEstabelecimento } from './entities/cliente-estabelecimento.entity.js';
import { PremioFidelidade } from './entities/premio-fidelidade.entity.js';
import { FidelidadeClienteController } from './fidelidade-cliente.controller.js';
import { FidelidadeClienteService } from './fidelidade-cliente.service.js';
import { FidelidadeService } from './fidelidade.service.js';
import { PremiosController } from './premios.controller.js';
import { PremiosService } from './premios.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Cliente,
      ClienteEstabelecimento,
      Estabelecimento,
      PremioFidelidade,
      Servico,
      Usuario,
    ]),
    EmailModule,
    EstabelecimentosModule,
  ],
  controllers: [FidelidadeClienteController, PremiosController],
  providers: [FidelidadeClienteService, FidelidadeService, PremiosService],
  exports: [FidelidadeService],
})
export class FidelidadeModule {}
