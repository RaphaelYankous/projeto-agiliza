import { IsEmail, IsString } from 'class-validator';

export class UsuarioCreateDto {
  @IsString({ message: 'validation.IS_STRING' })
  nome: string;

  @IsString({ message: 'validation.IS_STRING' })
  sobrenome: string;

  @IsEmail({}, { message: 'validation.IS_EMAIL' })
  email: string;

  @IsString({ message: 'validation.IS_STRING' })
  senha: string;
}
