import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateProfissionalDto {
  @ApiProperty({
    example: '1',
    description: 'ID do usuário associado ao profissional',
  })
  @IsString()
  usuarioId: string;

  @ApiPropertyOptional({
    example: 'a1b2c3d4-0000-0000-0000-000000000000',
    description:
      'Ignorado no cadastro: o vínculo usa o estabelecimento informado na URL.',
  })
  @IsOptional()
  @IsString()
  estabelecimentoId?: string;
}
