import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('cliente_estabelecimentos')
@Index('UQ_cliente_estabelecimento', ['clienteId', 'estabelecimentoId'], {
  unique: true,
})
export class ClienteEstabelecimento {
  @PrimaryColumn({ name: 'cliente_id', type: 'varchar', length: 36 })
  clienteId: string;

  @PrimaryColumn({ name: 'estabelecimento_id', type: 'varchar', length: 36 })
  estabelecimentoId: string;

  @Column({ type: 'int', default: 0 })
  pontos: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}