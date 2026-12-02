import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, ArrayUnique, IsArray, IsUUID } from 'class-validator';
import { UsuarioDto } from '../../usuarios/dtos/usuario.dto.js';

export class CreateProfissionalDto extends UsuarioDto {
  @ApiProperty({
    example: ['c1d2e3f4-0000-4000-8000-000000000000'],
    description: 'Serviços do estabelecimento que o profissional realiza (ao menos um)',
    type: [String],
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  servicoIds: string[];
}
