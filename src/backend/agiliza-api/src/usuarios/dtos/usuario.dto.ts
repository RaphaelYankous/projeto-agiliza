import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Length, MinLength } from 'class-validator';
import { IsCpf } from '../../common/validators/is-cpf.validator.js';
import { SENHA_TAMANHO_MINIMO } from '../../common/utils/senha.js';

export class UsuarioDto {
  @ApiProperty({ example: 'joao.silva@exemplo.com' })
  @IsNotEmpty({ message: 'validation.IS_NOT_EMPTY' })
  @IsEmail({}, { message: 'validation.IS_EMAIL' })
  email: string;

  @ApiProperty({ example: 'SenhaForte123@', minLength: SENHA_TAMANHO_MINIMO })
  @IsNotEmpty({ message: 'validation.IS_NOT_EMPTY' })
  @IsString({ message: 'validation.IS_STRING' })
  @MinLength(SENHA_TAMANHO_MINIMO, {
    message: `A senha deve ter pelo menos ${SENHA_TAMANHO_MINIMO} caracteres.`,
  })
  senha: string;

  @ApiProperty({ example: 'João' })
  @IsString({ message: 'validation.IS_STRING' })
  @IsNotEmpty({ message: 'validation.IS_NOT_EMPTY' })
  nome: string;

  @ApiProperty({ example: 'Silva' })
  @IsNotEmpty()
  @IsString({ message: 'validation.IS_STRING' })
  sobrenome: string;

  @ApiProperty({ example: '52998224725', description: 'CPF com ou sem máscara' })
  @IsNotEmpty({ message: 'validation.IS_NOT_EMPTY' })
  @IsCpf()
  cpf: string;

  @ApiProperty({ example: '(31) 99999-0000' })
  @IsString({ message: 'validation.IS_STRING' })
  @IsNotEmpty({ message: 'validation.IS_NOT_EMPTY' })
  @Length(8, 20)
  telefone: string;
}
