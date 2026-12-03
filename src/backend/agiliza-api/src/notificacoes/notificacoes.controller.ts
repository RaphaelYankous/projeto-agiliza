import {
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/types/jwt-payload.js';
import { NotificacoesService } from './notificacoes.service.js';

@ApiTags('Notificações')
@ApiBearerAuth()
@Controller('notificacoes')
export class NotificacoesController {
  constructor(private readonly service: NotificacoesService) {}

  @Get()
  @ApiOperation({ summary: 'Lista as notificações do usuário autenticado' })
  listar(
    @CurrentUser() user: JwtPayload,
    @Query('limite', new DefaultValuePipe(50), ParseIntPipe) limite: number,
  ) {
    return this.service.listar(user.sub, limite);
  }

  @Get('nao-lidas/contagem')
  @ApiOperation({ summary: 'Conta as notificações não lidas (para o selo do sino)' })
  contarNaoLidas(@CurrentUser() user: JwtPayload) {
    return this.service.contarNaoLidas(user.sub);
  }

  @Patch('lidas')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Marca todas as notificações do usuário como lidas' })
  marcarTodasComoLidas(@CurrentUser() user: JwtPayload) {
    return this.service.marcarTodasComoLidas(user.sub);
  }

  @Patch(':id/lida')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Marca uma notificação como lida' })
  marcarComoLida(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.service.marcarComoLida(user.sub, id);
  }
}
