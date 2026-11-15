import { MigrationInterface, QueryRunner } from 'typeorm';

export class AdicionarIndiceUnicoGestorEstabelecimentos1794200000000
  implements MigrationInterface
{
  name = 'AdicionarIndiceUnicoGestorEstabelecimentos1794200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'CREATE UNIQUE INDEX `IDX_estabelecimentos_gestor_id` ON `estabelecimentos` (`gestor_id`)',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'DROP INDEX `IDX_estabelecimentos_gestor_id` ON `estabelecimentos`',
    );
  }
}
