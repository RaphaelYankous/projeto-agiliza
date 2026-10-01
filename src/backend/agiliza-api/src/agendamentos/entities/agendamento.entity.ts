import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum StatusAgendamento {
  PENDENTE = 0,
  CONFIRMADO = 1,
  CONCLUIDO = 2,
  CANCELADO = 3,
}

@Entity('agendamentos')
@Index(['profissionalId', 'dataHoraInicio'])
export class Agendamento {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'cliente_id', type: 'varchar', length: 36 })
  clienteId: string;

  @Column({ name: 'profissional_id', type: 'varchar', length: 36 })
  profissionalId: string;

  @Column({ name: 'servico_id', type: 'varchar', length: 36 })
  servicoId: string;

  @Column({ type: 'int', default: StatusAgendamento.PENDENTE })
  status: StatusAgendamento;

  @Column({ name: 'data_hora_inicio', type: 'datetime' })
  dataHoraInicio: Date;

  @Column({ name: 'data_hora_fim', type: 'datetime' })
  dataHoraFim: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
