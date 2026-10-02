import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class EventoCreateDto {
  @IsString({ message: 'validation.IS_STRING' })
  @IsNotEmpty({ message: 'validation.IS_NOT_EMPTY' })
  nome: string;

  @IsDateString()
  @IsNotEmpty({ message: 'validation.IS_NOT_EMPTY' })
  data: string;
}
