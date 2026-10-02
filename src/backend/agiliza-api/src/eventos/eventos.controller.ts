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
import { EventosService } from './eventos.service.js';
import { Public } from '../common/decorators/public.decorator.js';
import { EventoCreateDto } from './dto/evento-create.dto.js';
import { EventoUpdateDto } from './dto/evento-update.dto.js';
import { EventoResponseDto } from './dto/evento-response.dto.js';

@Controller('eventos')
export class EventosController {
  constructor(private readonly eventosService: EventosService) {}

  @Post()
  @Public()
  create(@Body() dto: EventoCreateDto): Promise<EventoResponseDto> {
    return this.eventosService.create(dto);
  }

  @Get()
  @Public()
  findAll(): Promise<EventoResponseDto[]> {
    return this.eventosService.findAll();
  }

  @Get(':id')
  @Public()
  findOne(@Param('id') id: string): Promise<EventoResponseDto> {
    return this.eventosService.findOne(id);
  }

  @Patch(':id')
  @Public()
  update(@Param('id') id: string, @Body() dto: EventoUpdateDto): Promise<EventoResponseDto> {
    return this.eventosService.update(id, dto);
  }

  @Delete(':id')
  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.eventosService.delete(id);
  }
}
