import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Agendamento } from '../../agendamentos/entities/agendamento.entity.js';

import { Usuario } from '../../usuarios/entities/usuario.entity.js';

@Entity('profissionais')
export class Profissional {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'longblob', nullable: true, name: 'foto_perfil' })
  fotoPerfil?: Buffer;

  @Column({ type: 'varchar', length: 36, name: 'usuario_id' })
  usuarioId: string;

  @OneToOne(() => Usuario, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id' })
  usuario: Relation<Usuario>;

  @Column({
    type: 'varchar',
    length: 36,
    name: 'estabelecimento_id',
  })
  estabelecimentoId: string;

  @OneToMany(() => Agendamento, (agendamento) => agendamento.profissional)
  agendamentos: Relation<Agendamento[]>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
