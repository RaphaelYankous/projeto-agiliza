import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { IsEmail, IsString } from 'class-validator';
import { Exclude } from 'class-transformer'

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsEmail()
  email: string;

  @Column()
  @IsString()
  nome: string;

  @Column()
  @IsString()
  sobrenome: string;

  @Column()
  @Exclude()
  @IsString()
  senha: string;
}
