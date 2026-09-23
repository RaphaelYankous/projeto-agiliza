import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IsBoolean, IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('estabelecimentos')
export class Estabelecimento {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 150 })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @Column({ type: 'varchar', length: 150 })
  @IsString()
  @IsNotEmpty()
  razaoSocial: string;

  @Column({ type: 'varchar', length: 14, unique: true })
  @IsString()
  @IsNotEmpty()
  cnpj: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @Column({ type: 'text' })
  @IsString()
  @IsNotEmpty()
  endereco: string;

  @Column({ type: 'decimal', precision: 10, scale: 8 })
  latitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8 })
  longitude: number;

  @Column({ type: 'varchar', length: 20 })
  @IsString()
  @IsNotEmpty()
  telefone: string;

  @Column({ type: 'text', nullable: true })
  @IsString()
  @IsOptional()
  descricao: string;

  @Column({ type: 'blob', nullable: true, name: 'foto_perfil' })
  @IsOptional()
  fotoPerfil: Buffer;

  @Column({ type: 'json', nullable: true })
  @IsOptional()
  fotos: string[];

  @Column({ type: 'boolean', default: false })
  @IsBoolean()
  fidelidade: boolean;

  @Column({ type: 'json', nullable: true })
  @IsOptional()
  redeSocial: string[];

  @Column({ type: 'time', name: 'horario_abertura' })
  @IsString()
  @IsNotEmpty()
  horarioAbertura: string;

  @Column({ type: 'time', name: 'horario_fechamento' })
  @IsString()
  @IsNotEmpty()
  horarioFechamento: string;

  @Column({ name: 'admin_id', type: 'varchar', length: 36 })
  @IsString()
  @IsNotEmpty()
  adminId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
