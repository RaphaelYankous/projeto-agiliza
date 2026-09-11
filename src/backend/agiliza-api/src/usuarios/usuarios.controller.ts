import { Body, Controller, Get, Post } from '@nestjs/common';
import { UsuariosService } from './usuarios.service.js';
import { Usuario } from './entities/usuario.entity.js';
import { UsuarioCreateDto } from './dto/usuario-create.dto.js';
import { Public } from '../common/decorators/public.decorator.js';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  findAll(): Promise<Usuario[]> {
    return this.usuariosService.findAll();
  }

  @Post()
  @Public()
  create(@Body() dto: UsuarioCreateDto): Promise<Usuario> {
    return this.usuariosService.create(dto);
  }
}
