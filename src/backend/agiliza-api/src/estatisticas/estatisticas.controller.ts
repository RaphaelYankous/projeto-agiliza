import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { JwtPayload } from '../auth/types/jwt-payload.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import { PeriodoDto } from './periodo.dto.js';
import { EstatisticasService } from './estatisticas.service.js';

@ApiTags('Estatísticas')
@ApiBearerAuth()
@Controller()
export class EstatisticasController {
  constructor(private readonly service: EstatisticasService) {}

  @Get('estabelecimentos/meu/estatisticas')
  @Roles(Role.GESTOR)
  @ApiOperation({
    summary:
      'Métricas do estabelecimento no período: série diária, faturamento, ranking de profissionais e serviços, horários de pico e comparação com o período anterior',
  })
  @ApiResponse({ status: 400, description: 'Período inválido (formato, ordem ou mais de 366 dias).' })
  @ApiResponse({ status: 404, description: 'O gestor ainda não tem estabelecimento.' })
  doEstabelecimento(@CurrentUser() user: JwtPayload, @Query() periodo: PeriodoDto) {
    return this.service.doEstabelecimento(user.sub, periodo.de, periodo.ate);
  }

  @Get('minha-agenda/estatisticas')
  @Roles(Role.PROFISSIONAL)
  @ApiOperation({ summary: 'Desempenho do profissional no período (atendimentos, nota, ocupação)' })
  @ApiResponse({ status: 404, description: 'Profissional não encontrado.' })
  doProfissional(@CurrentUser() user: JwtPayload, @Query() periodo: PeriodoDto) {
    return this.service.doProfissional(user.sub, periodo.de, periodo.ate);
  }
}
