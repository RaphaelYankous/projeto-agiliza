import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { IsEmail, IsString } from 'class-validator';
import { Exclude } from 'class-transformer';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsEmail({}, { message: 'validation.IS_EMAIL' })
  email: string;

  @Column()
  @IsString({ message: 'validation.IS_STRING' })
  nome: string;

  @Column()
  @IsString({ message: 'validation.IS_STRING' })
  sobrenome: string;

  @Column()
  @Exclude()
  @IsString({ message: 'validation.IS_STRING' })
  senha: string;
}
