import { Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { JwtPayload } from '../auth/types/jwt-payload.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import { FavoritosService } from './favoritos.service.js';

@ApiTags('Favoritos')
@ApiBearerAuth()
@Controller('favoritos')
export class FavoritosController {
  constructor(private readonly service: FavoritosService) {}

  @Get()
  @Roles(Role.CLIENTE)
  @ApiOperation({ summary: 'Lista os estabelecimentos favoritos do cliente logado' })
  listar(@CurrentUser() user: JwtPayload) {
    return this.service.listar(user.sub);
  }

  @Put(':estabelecimentoId')
  @Roles(Role.CLIENTE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Favorita um estabelecimento (idempotente)' })
  @ApiResponse({ status: 204, description: 'Estabelecimento nos favoritos.' })
  @ApiResponse({ status: 404, description: 'Estabelecimento não encontrado.' })
  adicionar(
    @CurrentUser() user: JwtPayload,
    @Param('estabelecimentoId', ParseUUIDPipe) estabelecimentoId: string,
  ) {
    return this.service.adicionar(user.sub, estabelecimentoId);
  }

  @Delete(':estabelecimentoId')
  @Roles(Role.CLIENTE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um estabelecimento dos favoritos (idempotente)' })
  remover(
    @CurrentUser() user: JwtPayload,
    @Param('estabelecimentoId', ParseUUIDPipe) estabelecimentoId: string,
  ) {
    return this.service.remover(user.sub, estabelecimentoId);
  }
}
