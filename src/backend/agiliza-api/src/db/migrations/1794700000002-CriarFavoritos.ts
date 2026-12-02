import { MigrationInterface, QueryRunner } from 'typeorm';

// Estabelecimentos favoritos de cada cliente (um par cliente/estabelecimento só uma vez).
export class CriarFavoritos1794700000002 implements MigrationInterface {
  name = 'CriarFavoritos1794700000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`favoritos\` (
        \`id\` varchar(36) NOT NULL,
        \`cliente_id\` varchar(36) NOT NULL,
        \`estabelecimento_id\` varchar(36) NOT NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`),
        UNIQUE INDEX \`UQ_favoritos_cliente_estabelecimento\` (\`cliente_id\`, \`estabelecimento_id\`),
        CONSTRAINT \`FK_favoritos_cliente\` FOREIGN KEY (\`cliente_id\`)
          REFERENCES \`clientes\` (\`id\`) ON DELETE CASCADE,
        CONSTRAINT \`FK_favoritos_estabelecimento\` FOREIGN KEY (\`estabelecimento_id\`)
          REFERENCES \`estabelecimentos\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `favoritos`');
  }
}
