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
import { AdminCreateDto } from './dtos/admin-create.dto.js';
import { AdminUpdateDto } from './dtos/admin-update.dto.js';
import { AdminsService } from './admins.service.js';
import { Admin } from './entities/admin.entity.js';

@ApiTags('Admins')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admins')
export class AdminsController {
  constructor(private readonly adminsService: AdminsService) {}

  @Post()
  @Public()
  @ApiOperation({ summary: 'Cadastra um administrador' })
  create(@Body() dto: AdminCreateDto): Promise<Admin> {
    return this.adminsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista os administradores' })
  findAll(): Promise<Admin[]> {
    return this.adminsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um administrador por ID' })
  findOne(@Param('id') id: string): Promise<Admin> {
    return this.adminsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um administrador' })
  update(@Param('id') id: string, @Body() dto: AdminUpdateDto): Promise<Admin> {
    return this.adminsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um administrador' })
  remove(@Param('id') id: string) {
    return this.adminsService.remove(id);
  }
}