import { IsEmail, IsString } from 'class-validator';

export class UsuarioLoginDto {
  @IsEmail()
  email: string;

  @IsString()
  senha: string;
}
