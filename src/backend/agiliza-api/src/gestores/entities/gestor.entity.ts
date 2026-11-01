import { Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';

@Entity('admins')
export class Admin {
  @PrimaryColumn({ name: 'usuario_id', type: 'varchar', length: 36 })
  usuarioId: string;

  @OneToOne(() => Usuario, (usuario) => usuario.admin, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id', foreignKeyConstraintName: 'FK_admins_usuario' })
  usuario: Relation<Usuario>;
}