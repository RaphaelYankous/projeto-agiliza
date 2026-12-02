import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsuariosService } from './usuarios.service.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/types/jwt-payload.js';

@ApiTags('Usuários')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get('me/foto')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtém a foto de perfil do usuário autenticado, de qualquer perfil' })
  minhaFoto(@CurrentUser() user: JwtPayload): Promise<{ foto: string | null }> {
    return this.usuariosService.fotoDe(user.sub);
  }
}
