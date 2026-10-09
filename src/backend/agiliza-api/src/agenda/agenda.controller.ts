import { Controller, Get, Post, Patch, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { AgendasService } from './agenda.service.js';
import { CreateDisponibilidadeDto } from './dto/create-disponibilidade.dto.js';
import { UpdateDisponibilidadeDto } from './dto/update-disponibilidade.dto.js';
import { CreateBloqueioDto } from './dto/create-bloqueio.dto.js';

@ApiTags('Agendas')
@ApiBearerAuth()
@Controller()
export class AgendasController {
  constructor(private readonly agendasService: AgendasService) {}

  // ---------- Disponibilidades ----------

  @Post('profissionais/:profissionalId/disponibilidades')
  @ApiOperation({ summary: 'Cadastra um horário recorrente de disponibilidade' })
  createDisponibilidade(
    @Param('profissionalId') profissionalId: string,
    @Body() dto: CreateDisponibilidadeDto,
  ) {
    return this.agendasService.createDisponibilidade(profissionalId, dto);
  }

  @Get('profissionais/:profissionalId/disponibilidades')
  @ApiOperation({ summary: 'Lista as disponibilidades de um profissional' })
  findDisponibilidades(@Param('profissionalId') profissionalId: string) {
    return this.agendasService.findDisponibilidadesByProfissional(profissionalId);
  }

  @Patch('disponibilidades/:id')
  @ApiOperation({ summary: 'Atualiza uma disponibilidade' })
  updateDisponibilidade(@Param('id') id: string, @Body() dto: UpdateDisponibilidadeDto) {
    return this.agendasService.updateDisponibilidade(id, dto);
  }

  @Delete('disponibilidades/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove uma disponibilidade' })
  removeDisponibilidade(@Param('id') id: string) {
    return this.agendasService.removeDisponibilidade(id);
  }

  // ---------- Bloqueios ----------

  @Post('profissionais/:profissionalId/bloqueios')
  @ApiOperation({ summary: 'Cadastra um bloqueio (folga, férias, imprevisto)' })
  createBloqueio(
    @Param('profissionalId') profissionalId: string,
    @Body() dto: CreateBloqueioDto,
  ) {
    return this.agendasService.createBloqueio(profissionalId, dto);
  }

  @Get('profissionais/:profissionalId/bloqueios')
  @ApiOperation({ summary: 'Lista os bloqueios de um profissional' })
  findBloqueios(@Param('profissionalId') profissionalId: string) {
    return this.agendasService.findBloqueiosByProfissional(profissionalId);
  }

  @Delete('bloqueios/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um bloqueio' })
  removeBloqueio(@Param('id') id: string) {
    return this.agendasService.removeBloqueio(id);
  }

  // ---------- Horários disponíveis ----------

  @Get('profissionais/:profissionalId/horarios-disponiveis')
  @ApiOperation({ summary: 'Calcula os horários livres de um profissional em uma data' })
  getHorariosDisponiveis(
    @Param('profissionalId') profissionalId: string,
    @Query('data') data: string,
    @Query('servicoId') servicoId: string,
  ) {
    return this.agendasService.getHorariosDisponiveis(profissionalId, data, servicoId);
  }
}