import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, Matches } from 'class-validator';

const DATA = /^\d{4}-\d{2}-\d{2}$/;

export class PeriodoDto {
  @ApiPropertyOptional({ example: '2030-10-01', description: 'Primeiro dia (padrão: 29 dias antes de "ate")' })
  @Matches(DATA, { message: 'Use o formato AAAA-MM-DD.' })
  @IsOptional()
  de?: string;

  @ApiPropertyOptional({ example: '2030-10-30', description: 'Último dia, inclusivo (padrão: hoje)' })
  @Matches(DATA, { message: 'Use o formato AAAA-MM-DD.' })
  @IsOptional()
  ate?: string;
}
