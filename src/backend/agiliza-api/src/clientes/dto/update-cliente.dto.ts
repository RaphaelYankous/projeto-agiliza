import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsString, ValidateIf } from 'class-validator';
import { CreateClienteDto } from './create-cliente.dto.js';

export class UpdateClienteDto extends PartialType(CreateClienteDto) {
  @ApiPropertyOptional({ description: 'Obrigatória quando a senha é alterada' })
  @ValidateIf((dto: UpdateClienteDto) => dto.senha !== undefined)
  @IsString()
  @IsNotEmpty({ message: 'Informe a senha atual para definir uma nova senha.' })
  senhaAtual?: string;
}
