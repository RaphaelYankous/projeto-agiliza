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
import { Public } from '../common/decorators/public.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import { GestorCreateDto } from './dtos/gestor-create.dto.js';
import { GestorUpdateDto } from './dtos/gestor-update.dto.js';
import { GestoresService } from './gestores.service.js';
import { Gestor } from './entities/gestor.entity.js';

@ApiTags('Gestores')
@ApiBearerAuth()
@Roles(Role.GESTOR)
@Controller('gestores')
export class GestoresController {
  constructor(private readonly gestoresService: GestoresService) {}

  @Post()
  @Public()
  @ApiOperation({ summary: 'Cadastra um gestor' })
  create(@Body() dto: GestorCreateDto): Promise<Gestor> {
    return this.gestoresService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista os gestores' })
  findAll(): Promise<Gestor[]> {
    return this.gestoresService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um gestor por ID' })
  findOne(@Param('id') id: string): Promise<Gestor> {
    return this.gestoresService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um gestor' })
  update(@Param('id') id: string, @Body() dto: GestorUpdateDto): Promise<Gestor> {
    return this.gestoresService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um gestor' })
  remove(@Param('id') id: string) {
    return this.gestoresService.remove(id);
  }
}