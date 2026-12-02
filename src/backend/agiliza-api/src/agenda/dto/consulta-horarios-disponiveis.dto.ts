import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString, Matches } from 'class-validator';

export class ConsultaHorariosDisponiveisDto {
  @ApiProperty({ example: '2026-12-15', description: 'Data no formato AAAA-MM-DD' })
  @IsDateString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'data deve estar no formato AAAA-MM-DD' })
  data: string;

  @ApiProperty({ description: 'Serviço que será agendado' })
  @IsString()
  @IsNotEmpty()
  servicoId: string;
}
