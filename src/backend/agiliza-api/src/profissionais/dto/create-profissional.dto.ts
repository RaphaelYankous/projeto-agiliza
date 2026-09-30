import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateProfissionalDto {
  @ApiProperty({
    example: 1,
    description: 'ID do usuário associado ao profissional',
  })
  @IsInt()
  @IsPositive()
  usuarioId: number;

  @ApiProperty({
    example: 'a1b2c3d4-0000-0000-0000-000000000000',
  })
  @IsString()
  @IsNotEmpty()
  estabelecimentoId: string;
}