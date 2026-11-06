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

import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import type { JwtPayload } from '../auth/types/jwt-payload.js';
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
  @Roles(Role.GESTOR)
  @ApiOperation({
    summary: 'Cadastra um novo profissional no estabelecimento do gestor logado',
  })
  create(
    @Param('estabelecimentoId') estabelecimentoId: string,
    @CurrentUser() user: JwtPayload,
    @Body() createProfissionalDto: CreateProfissionalDto,
  ) {
    return this.profissionaisService.create(
      estabelecimentoId,
      user.sub,
      createProfissionalDto,
    );
  }

  @Get()
  @Roles(Role.GESTOR)
  @ApiOperation({
    summary: 'Lista, em ordem alfabética, os profissionais do estabelecimento do gestor logado',
  })
  findAll(
    @Param('estabelecimentoId') estabelecimentoId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.profissionaisService.findAllByEstabelecimento(
      estabelecimentoId,
      user.sub,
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