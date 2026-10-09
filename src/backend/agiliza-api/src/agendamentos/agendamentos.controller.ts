import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AgendamentosService } from './agendamentos.service.js';
import { CreateAgendamentoDto } from './dto/create-agendamento.dto.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import type { JwtPayload } from '../auth/types/jwt-payload.js';

@ApiTags('Agendamentos')
@ApiBearerAuth()
@Controller('agendamentos')
export class AgendamentosController {
  constructor(private readonly agendamentosService: AgendamentosService) {}

  @Post()
  @Roles(Role.CLIENTE)
  @ApiOperation({ summary: 'Cria um agendamento para o cliente logado' })
  @ApiResponse({ status: 201, description: 'Agendamento criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou fora do horário de funcionamento.' })
  @ApiResponse({ status: 404, description: 'Cliente, profissional ou serviço não encontrado.' })
  @ApiResponse({ status: 409, description: 'O horário selecionado não está mais disponível.' })
  create(@CurrentUser() user: JwtPayload, @Body() createAgendamentoDto: CreateAgendamentoDto) {
    return this.agendamentosService.create(user.sub, createAgendamentoDto);
  }
}
