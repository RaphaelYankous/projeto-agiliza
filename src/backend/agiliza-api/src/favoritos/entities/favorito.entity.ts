import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Cliente } from '../../clientes/entities/cliente.entity.js';
import { Estabelecimento } from '../../estabelecimentos/entities/estabelecimento.entity.js';

@Entity('favoritos')
@Index('UQ_favoritos_cliente_estabelecimento', ['clienteId', 'estabelecimentoId'], { unique: true })
export class Favorito {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'cliente_id', type: 'varchar', length: 36 })
  clienteId: string;

  @ManyToOne(() => Cliente, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cliente_id', foreignKeyConstraintName: 'FK_favoritos_cliente' })
  cliente: Relation<Cliente>;

  @Column({ name: 'estabelecimento_id', type: 'varchar', length: 36 })
  estabelecimentoId: string;

  @ManyToOne(() => Estabelecimento, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'estabelecimento_id', foreignKeyConstraintName: 'FK_favoritos_estabelecimento' })
  estabelecimento: Relation<Estabelecimento>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
