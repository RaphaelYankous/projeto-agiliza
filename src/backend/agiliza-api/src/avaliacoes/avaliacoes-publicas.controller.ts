import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { JwtPayload } from '../auth/types/jwt-payload.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Public } from '../common/decorators/public.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import { AvaliacoesPublicasService } from './avaliacoes-publicas.service.js';
import { ResponderAvaliacaoDto } from './dto/responder-avaliacao.dto.js';

@ApiTags('Avaliações públicas')
@Controller()
export class AvaliacoesPublicasController {
  constructor(private readonly service: AvaliacoesPublicasService) {}

  @Get('estabelecimentos/:id/avaliacoes')
  @Public()
  @ApiOperation({ summary: 'Avaliações de um estabelecimento: média, distribuição por nota e lista paginada' })
  @ApiResponse({ status: 404, description: 'Estabelecimento não encontrado.' })
  listarDoEstabelecimento(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('pagina', new DefaultValuePipe(1), ParseIntPipe) pagina: number,
    @Query('limite', new DefaultValuePipe(10), ParseIntPipe) limite: number,
  ) {
    return this.service.listarDoEstabelecimento(id, pagina, limite);
  }

  @Get('profissionais/:id/avaliacoes')
  @Public()
  @ApiOperation({ summary: 'Avaliações de um profissional: média, distribuição por nota e lista paginada' })
  @ApiResponse({ status: 404, description: 'Profissional não encontrado.' })
  listarDoProfissional(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('pagina', new DefaultValuePipe(1), ParseIntPipe) pagina: number,
    @Query('limite', new DefaultValuePipe(10), ParseIntPipe) limite: number,
  ) {
    return this.service.listarDoProfissional(id, pagina, limite);
  }

  @Put('avaliacoes/:id/resposta')
  @ApiBearerAuth()
  @Roles(Role.GESTOR)
  @ApiOperation({ summary: 'O gestor responde (ou edita a resposta de) uma avaliação do seu estabelecimento' })
  @ApiResponse({ status: 403, description: 'A avaliação é de outro estabelecimento.' })
  @ApiResponse({ status: 404, description: 'Avaliação não encontrada.' })
  responder(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: ResponderAvaliacaoDto,
  ) {
    return this.service.responder(user.sub, id, dto.resposta);
  }
}
