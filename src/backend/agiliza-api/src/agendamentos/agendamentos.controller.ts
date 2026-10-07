import { Body, Controller, Param, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AgendamentosService } from './agendamentos.service.js';
import { UpdateAgendamentoStatusDto } from './dto/update-agendamento-status.dto.js';

@ApiTags('Agendamentos')
@ApiBearerAuth()
@Controller('agendamentos')
export class AgendamentosController {
  constructor(private readonly agendamentosService: AgendamentosService) {}

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza o status de um agendamento' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateAgendamentoStatusDto,
  ) {
    return this.agendamentosService.updateStatus(id, dto);
  }
}