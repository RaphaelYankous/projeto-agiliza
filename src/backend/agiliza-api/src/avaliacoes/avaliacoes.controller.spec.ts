import { Test, TestingModule } from '@nestjs/testing';
import { AvaliacoesController } from './avaliacoes.controller.js';
import { AvaliacoesService } from './avaliacoes.service.js';

describe('AvaliacoesController', () => {
  let controller: AvaliacoesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AvaliacoesController],
      providers: [AvaliacoesService],
    }).compile();

    controller = module.get<AvaliacoesController>(AvaliacoesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
