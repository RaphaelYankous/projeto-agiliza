import { MigrationInterface, QueryRunner } from 'typeorm';

// Marca quando o lembrete (e-mail + notificação) de um agendamento foi enviado,
// para a rotina de lembretes não enviar duas vezes.
export class AdicionarLembreteEnviadoEmAgendamentos1794700000000 implements MigrationInterface {
  name = 'AdicionarLembreteEnviadoEmAgendamentos1794700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `agendamentos` ADD `lembrete_enviado_em` datetime NULL DEFAULT NULL',
    );
    await queryRunner.query(
      'CREATE INDEX `IDX_agendamentos_status_inicio` ON `agendamentos` (`status`, `data_hora_inicio`)',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX `IDX_agendamentos_status_inicio` ON `agendamentos`');
    await queryRunner.query('ALTER TABLE `agendamentos` DROP COLUMN `lembrete_enviado_em`');
  }
}
