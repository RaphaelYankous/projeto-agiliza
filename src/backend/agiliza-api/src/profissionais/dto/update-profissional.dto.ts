import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateProfissionalDto {
  @ApiPropertyOptional({
    example: '1',
    description: 'ID do usuário associado ao profissional',
  })
  @IsOptional()
  @IsString()
  usuarioId?: string;

  @ApiPropertyOptional({ example: 'a1b2c3d4-0000-0000-0000-000000000000' })
  @IsOptional()
  @IsString()
  estabelecimentoId?: string;
}
