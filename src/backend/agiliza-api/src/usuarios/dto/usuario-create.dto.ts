import { IsEmail, IsString } from 'class-validator';

export class UsuarioCreateDto {
  @IsString()
  nome: string;

  @IsString()
  sobrenome: string;

  @IsEmail()
  email: string;

  @IsString()
  senha: string;
}
