import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsPositive, IsString, Min } from 'class-validator';

export class CreateServicoDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty()
  @IsInt()
  @IsPositive()
  preco: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  descricao: string;

  @ApiProperty()
  @IsInt()
  @IsPositive()
  duracao: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  pontoFidelidade: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  estabelecimentoId: string;
}