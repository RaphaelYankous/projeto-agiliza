import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsArray,
  ArrayMaxSize,
} from 'class-validator';

export class CreateEstabelecimentoDto {
  @ApiProperty({ example: 'Barber Shop Premium' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'Barber Shop Premium LTDA' })
  @IsString()
  @IsNotEmpty()
  razaoSocial: string;

  @ApiProperty({ example: '12345678000199' })
  @IsString()
  @IsNotEmpty()
  cnpj: string;

  @ApiProperty({ example: 'contato@barbershop.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'Rua Example, 123 - Belo Horizonte/MG' })
  @IsString()
  @IsNotEmpty()
  endereco: string;

  @ApiProperty({ example: '(31) 99999-0000' })
  @IsString()
  @IsNotEmpty()
  telefone: string;

  @ApiPropertyOptional({ example: 'Barbearia premium com serviços de alta qualidade.' })
  @IsString()
  @IsOptional()
  descricao?: string;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  fidelidade?: boolean;

  @ApiPropertyOptional({ example: ['https://instagram.com/barbershop'] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  @IsOptional()
  redeSocial?: string[];

  @ApiProperty({ example: '09:00' })
  @IsString()
  @IsNotEmpty()
  horarioAbertura: string;

  @ApiProperty({ example: '19:00' })
  @IsString()
  @IsNotEmpty()
  horarioFechamento: string;

  @ApiProperty({ example: 'a1b2c3d4-0000-0000-0000-000000000000' })
  @IsString()
  @IsNotEmpty()
  adminId: string;
}
