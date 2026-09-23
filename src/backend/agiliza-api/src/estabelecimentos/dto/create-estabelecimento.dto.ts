import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsArray,
  ArrayMaxSize,
  Max,
  Min,
} from 'class-validator';

export class CreateEstabelecimentoDto {
  @ApiProperty({ })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ })
  @IsString()
  @IsNotEmpty()
  razaoSocial: string;

  @ApiProperty({ })
  @IsString()
  @IsNotEmpty()
  cnpj: string;

  @ApiProperty({ })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ })
  @IsString()
  @IsNotEmpty()
  endereco: string;

  @ApiProperty({ })
  @IsNumber()
  @IsNotEmpty()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({ })
  @IsNumber()
  @IsNotEmpty()
  @Min(-180)
  @Max(180)
  longitude: number;

  @ApiProperty({ })
  @IsString()
  @IsNotEmpty()
  telefone: string;

  @ApiPropertyOptional({ })
  @IsString()
  @IsOptional()
  descricao?: string;

  @ApiPropertyOptional({ })
  @IsBoolean()
  @IsOptional()
  fidelidade?: boolean;

  @ApiPropertyOptional({ })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  @IsOptional()
  redeSocial?: string[];

  @ApiProperty({ })
  @IsString()
  @IsNotEmpty()
  horarioAbertura: string;

  @ApiProperty({ })
  @IsString()
  @IsNotEmpty()
  horarioFechamento: string;

  @ApiProperty({ })
  @IsString()
  @IsNotEmpty()
  adminId: string;
}
