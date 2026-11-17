import { MigrationInterface, QueryRunner } from 'typeorm';

export class AtualizarStatusEPontosProcessadosAgendamentos1794300000000
  implements MigrationInterface
{
  name = 'AtualizarStatusEPontosProcessadosAgendamentos1794300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'UPDATE `agendamentos` SET `status` = 0 WHERE `status` = 1',
    );
    await queryRunner.query(
      "ALTER TABLE `agendamentos` MODIFY `status` int NOT NULL DEFAULT '0' COMMENT '0=pendente, 2=concluido, 3=cancelado, 4=nao_compareceu'",
    );
    await queryRunner.query(
      'ALTER TABLE `agendamentos` ADD `pontos_processados_em` datetime NULL',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `agendamentos` DROP COLUMN `pontos_processados_em`',
    );
    await queryRunner.query(
      "ALTER TABLE `agendamentos` MODIFY `status` int NOT NULL DEFAULT '0' COMMENT '0=pendente, 1=confirmado, 2=concluido, 3=cancelado'",
    );
  }
}
