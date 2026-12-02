import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

// Sem tamanho mínimo de senha: contas antigas foram criadas com mínimo de 6.
export class UsuarioLoginDto {
  @ApiProperty({ example: 'joao.silva@exemplo.com' })
  @IsNotEmpty({ message: 'validation.IS_NOT_EMPTY' })
  @IsEmail({}, { message: 'validation.IS_EMAIL' })
  email: string;

  @ApiProperty({ example: 'SenhaForte123@' })
  @IsNotEmpty({ message: 'validation.IS_NOT_EMPTY' })
  @IsString({ message: 'validation.IS_STRING' })
  senha: string;
}
