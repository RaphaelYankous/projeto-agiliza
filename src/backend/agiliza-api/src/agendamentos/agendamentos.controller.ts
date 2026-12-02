import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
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

  // Precisa ficar antes de qualquer rota GET com ':id', senão "meus" seria lido como um ID.
  @Get('meus')
  @Roles(Role.CLIENTE)
  @ApiOperation({ summary: 'Lista os agendamentos do cliente logado' })
  @ApiResponse({
    status: 200,
    description: 'Agendamentos do cliente, do mais recente ao mais antigo.',
  })
  @ApiResponse({ status: 404, description: 'Cliente não encontrado.' })
  listarMeus(@CurrentUser() user: JwtPayload) {
    return this.agendamentosService.listarDoCliente(user.sub);
  }

  @Get('meus/recentes')
  @Roles(Role.CLIENTE)
  @ApiOperation({ summary: 'Serviços e profissionais já atendidos, para agendar de novo' })
  listarRecentes(@CurrentUser() user: JwtPayload) {
    return this.agendamentosService.listarRecentesDoCliente(user.sub);
  }

  @Get('resumo/:estabelecimentoId')
  @Roles(Role.GESTOR)
  @ApiOperation({ summary: 'Consulta o resumo mensal de um estabelecimento do gestor' })
  resumoMensal(
    @CurrentUser() user: JwtPayload,
    @Param('estabelecimentoId') estabelecimentoId: string,
  ) {
    return this.agendamentosService.resumoMensalDoEstabelecimento(user.sub, estabelecimentoId);
  }

  @Delete(':id')
  @Roles(Role.CLIENTE, Role.PROFISSIONAL, Role.GESTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Cancela um agendamento pendente antes do início (cliente, profissional ou gestor vinculado)',
  })
  @ApiResponse({
    status: 204,
    description: 'Agendamento cancelado. O horário volta a ficar livre.',
  })
  @ApiResponse({ status: 403, description: 'O usuário não tem vínculo com este agendamento.' })
  @ApiResponse({ status: 404, description: 'Agendamento não encontrado.' })
  @ApiResponse({
    status: 409,
    description: 'O atendimento já começou ou o agendamento não está pendente.',
  })
  cancel(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.agendamentosService.cancel(user.sub, user.role, id);
  }

  @Post(':id/nao-compareceu')
  @Roles(Role.PROFISSIONAL, Role.GESTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Marca um atendimento como não compareceu (do início até 23:59 do mesmo dia em Brasília)',
  })
  @ApiResponse({
    status: 204,
    description: 'Agendamento marcado como não compareceu.',
  })
  @ApiResponse({ status: 403, description: 'O usuário não tem vínculo com este agendamento.' })
  @ApiResponse({ status: 404, description: 'Agendamento não encontrado.' })
  @ApiResponse({
    status: 409,
    description: 'Fora do prazo permitido ou status inválido para marcação de falta.',
  })
  marcarNaoCompareceu(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.agendamentosService.marcarNaoCompareceu(user.sub, user.role, id);
  }
}
