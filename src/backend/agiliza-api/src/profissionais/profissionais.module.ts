import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Profissional } from './dto/entities/profissional.entity.js';
import { ProfissionaisService } from './profissionais.service.js';
import { ProfissionaisController } from './profissionais.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Profissional]),
  ],
  controllers: [
    ProfissionaisController,
  ],
  providers: [
    ProfissionaisService,
  ],
  exports: [
    ProfissionaisService,
  ],
})
export class ProfissionaisModule {}