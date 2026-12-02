import { MigrationInterface, QueryRunner } from 'typeorm';

// Categoria principal do estabelecimento (cabelo, barba, unhas, estética, maquiagem),
// usada nos filtros por categoria da busca.
export class AdicionarCategoriaEstabelecimentos1794700000001 implements MigrationInterface {
  name = 'AdicionarCategoriaEstabelecimentos1794700000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `estabelecimentos` ADD `categoria` varchar(20) NULL DEFAULT NULL',
    );
    await queryRunner.query(
      'CREATE INDEX `IDX_estabelecimentos_categoria` ON `estabelecimentos` (`categoria`)',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX `IDX_estabelecimentos_categoria` ON `estabelecimentos`');
    await queryRunner.query('ALTER TABLE `estabelecimentos` DROP COLUMN `categoria`');
  }
}
