import { Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { JwtPayload } from '../auth/types/jwt-payload.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import { FidelidadeClienteService } from './fidelidade-cliente.service.js';

@ApiTags('Fidelidade')
@ApiBearerAuth()
@Roles(Role.CLIENTE)
@Controller('fidelidade')
export class FidelidadeClienteController {
  constructor(private readonly fidelidadeClienteService: FidelidadeClienteService) {}

  @Get('meus-pontos')
  @ApiOperation({ summary: 'Lista os saldos de fidelidade do cliente por estabelecimento' })
  meusPontos(@CurrentUser() user: JwtPayload) {
    return this.fidelidadeClienteService.listarMeusPontos(user.sub);
  }

  @Post('premios/:id/resgatar')
  @ApiOperation({ summary: 'Resgata um prêmio de fidelidade usando os pontos do estabelecimento' })
  resgatar(@CurrentUser() user: JwtPayload, @Param('id') premioId: string) {
    return this.fidelidadeClienteService.resgatar(user.sub, premioId);
  }
}
