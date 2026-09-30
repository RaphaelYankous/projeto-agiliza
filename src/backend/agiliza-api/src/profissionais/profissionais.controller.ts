import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { ProfissionaisService } from './profissionais.service.js';
import { CreateProfissionalDto } from './dto/create-profissional.dto.js';
import { UpdateProfissionalDto } from './dto/update-profissional.dto.js';

@ApiTags('Profissionais')
@ApiBearerAuth()
@Controller('estabelecimentos/:estabelecimentoId/profissionais')
export class ProfissionaisController {
  constructor(
    private readonly profissionaisService: ProfissionaisService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Cadastra um novo profissional no estabelecimento',
  })
  create(
    @Param('estabelecimentoId') estabelecimentoId: string,
    @Body() createProfissionalDto: CreateProfissionalDto,
  ) {
    createProfissionalDto.estabelecimentoId = estabelecimentoId;

    return this.profissionaisService.create(
      createProfissionalDto,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Lista todos os profissionais de um estabelecimento',
  })
  findAll(
    @Param('estabelecimentoId') estabelecimentoId: string,
  ) {
    return this.profissionaisService.findAllByEstabelecimento(
      estabelecimentoId,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Recupera os detalhes de um profissional por ID',
  })
  findOne(@Param('id') id: string) {
    return this.profissionaisService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Atualiza dados de um profissional',
  })
  update(
    @Param('estabelecimentoId') estabelecimentoId: string,
    @Param('id') id: string,
    @Body() updateProfissionalDto: UpdateProfissionalDto,
  ) {
    return this.profissionaisService.update(
      id,
      updateProfissionalDto,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove um profissional',
  })
  remove(
    @Param('estabelecimentoId') estabelecimentoId: string,
    @Param('id') id: string,
  ) {
    return this.profissionaisService.remove(id);
  }
}