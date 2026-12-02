import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ResponderAvaliacaoDto {
  @ApiProperty({ example: 'Obrigada pela visita! Esperamos você de volta.', maxLength: 500 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Escreva a resposta.' })
  @MaxLength(500)
  resposta: string;
}
