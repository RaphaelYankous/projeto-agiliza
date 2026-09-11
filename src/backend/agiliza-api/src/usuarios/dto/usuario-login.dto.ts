import { IsEmail, IsString } from 'class-validator';

export class UsuarioLoginDto {
  @IsEmail({}, { message: 'validation.IS_EMAIL' })
  email: string;

  @IsString({ message: 'validation.IS_STRING' })
  senha: string;
}
