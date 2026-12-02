import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsString, ValidateIf } from 'class-validator';
import { GestorCreateDto } from './gestor-create.dto.js';

export class GestorUpdateDto extends PartialType(GestorCreateDto) {
  @ApiPropertyOptional({ description: 'Obrigatória quando a senha é alterada' })
  @ValidateIf((dto: GestorUpdateDto) => dto.senha !== undefined)
  @IsString()
  @IsNotEmpty({ message: 'Informe a senha atual para definir uma nova senha.' })
  senhaAtual?: string;
}
