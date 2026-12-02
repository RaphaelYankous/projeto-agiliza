import { MigrationInterface, QueryRunner } from 'typeorm';

// Versão dos JWTs de cada usuário. Incrementá-la (troca/redefinição de senha,
// exclusão de profissional) revoga os tokens emitidos antes, que de outro modo
// valeriam até expirar.
export class AdicionarTokenVersaoUsuarios1794500000000 implements MigrationInterface {
  name = 'AdicionarTokenVersaoUsuarios1794500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `usuarios` ADD `token_versao` int NOT NULL DEFAULT 0 AFTER `senha`',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE `usuarios` DROP COLUMN `token_versao`');
  }
}
