import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { IsCpf } from '../../common/validators/is-cpf.validator.js';
import { SENHA_TAMANHO_MINIMO } from '../../common/utils/senha.js';

export class CreateClienteDto {
  @ApiProperty({ example: 'João' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'Silva' })
  @IsString()
  @IsNotEmpty()
  sobrenome: string;

  @ApiProperty({ example: 'joao.silva@exemplo.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SenhaForte123@', minLength: SENHA_TAMANHO_MINIMO })
  @IsString()
  @MinLength(SENHA_TAMANHO_MINIMO, {
    message: `A senha deve ter pelo menos ${SENHA_TAMANHO_MINIMO} caracteres.`,
  })
  senha: string;

  @ApiProperty({ example: '52998224725', description: 'CPF com ou sem máscara' })
  @IsString()
  @IsNotEmpty()
  @IsCpf()
  cpf: string;

  @ApiProperty({ example: '(31) 98765-4321' })
  @IsString()
  @IsNotEmpty()
  telefone: string;
}
