import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class AtualizarServicoPerfilDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  preco?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  duracao?: number;
}
