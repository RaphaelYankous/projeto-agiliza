import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Estabelecimento } from '../../estabelecimentos/entities/estabelecimento.entity.js';
import { Servico } from '../../servicos/entities/servico.entity.js';

@Entity('premios_fidelidade')
@Index('UQ_premios_fidelidade_servico_desconto', ['estabelecimentoId', 'servicoId', 'desconto'], {
  unique: true,
})
export class PremioFidelidade {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'estabelecimento_id', type: 'varchar', length: 36 })
  estabelecimentoId: string;

  @ManyToOne(() => Estabelecimento, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'estabelecimento_id',
    foreignKeyConstraintName: 'FK_premios_fidelidade_estabelecimento',
  })
  estabelecimento: Relation<Estabelecimento>;

  @Column({ name: 'servico_id', type: 'varchar', length: 36 })
  servicoId: string;

  @ManyToOne(() => Servico, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'servico_id', foreignKeyConstraintName: 'FK_premios_fidelidade_servico' })
  servico: Relation<Servico>;

  @Column({ type: 'int' })
  desconto: number;

  @Column({ name: 'pontos_necessarios', type: 'int' })
  pontosNecessarios: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
