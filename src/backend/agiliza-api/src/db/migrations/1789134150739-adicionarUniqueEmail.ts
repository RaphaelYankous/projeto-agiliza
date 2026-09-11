import { MigrationInterface, QueryRunner } from 'typeorm';

export class AdicionarUniqueEmail1789134150739 implements MigrationInterface {
  name = 'AdicionarUniqueEmail1789134150739';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`usuarios\` ADD UNIQUE INDEX \`idx_email_unique\` (\`email\`)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX \`idx_email_unique\` ON \`usuarios\``);
  }
}
