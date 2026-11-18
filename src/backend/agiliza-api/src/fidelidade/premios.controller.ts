import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { JwtPayload } from '../auth/types/jwt-payload.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import { CreatePremioDto } from './dto/create-premio.dto.js';
import { UpdatePremioDto } from './dto/update-premio.dto.js';
import { PremiosService } from './premios.service.js';

@ApiTags('Fidelidade')
@ApiBearerAuth()
@Controller('estabelecimentos')
export class PremiosController {
  constructor(private readonly premiosService: PremiosService) {}

  @Get('meu/premios')
  @Roles(Role.GESTOR)
  @ApiOperation({ summary: 'Lista os prêmios de fidelidade do estabelecimento do gestor logado' })
  listar(@CurrentUser() user: JwtPayload) {
    return this.premiosService.listar(user.sub);
  }

  @Post('meu/premios')
  @Roles(Role.GESTOR)
  @ApiOperation({ summary: 'Cadastra um prêmio de fidelidade no estabelecimento do gestor logado' })
  criar(@CurrentUser() user: JwtPayload, @Body() dto: CreatePremioDto) {
    return this.premiosService.criar(user.sub, dto);
  }

  @Patch('meu/premios/:id')
  @Roles(Role.GESTOR)
  @ApiOperation({ summary: 'Edita um prêmio de fidelidade do estabelecimento do gestor logado' })
  atualizar(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdatePremioDto,
  ) {
    return this.premiosService.atualizar(user.sub, id, dto);
  }

  @Delete('meu/premios/:id')
  @Roles(Role.GESTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Exclui um prêmio de fidelidade do estabelecimento do gestor logado' })
  remover(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.premiosService.remover(user.sub, id);
  }

  @Get(':id/premios')
  @Roles(Role.CLIENTE)
  @ApiOperation({ summary: 'Lista os prêmios de fidelidade de um estabelecimento com a fidelidade ligada' })
  listarDoEstabelecimento(@Param('id') id: string) {
    return this.premiosService.listarDoEstabelecimento(id);
  }
}
