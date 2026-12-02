import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { SENHA_TAMANHO_MINIMO } from '../../common/utils/senha.js';

export class RedefinirSenhaDto {
  @IsString({ message: 'Token inválido.' })
  @IsNotEmpty({ message: 'O token é obrigatório.' })
  token: string;

  @IsString({ message: 'A senha deve ser um texto.' })
  @MinLength(SENHA_TAMANHO_MINIMO, {
    message: `A senha deve conter no mínimo ${SENHA_TAMANHO_MINIMO} caracteres.`,
  })
  novaSenha: string;
}