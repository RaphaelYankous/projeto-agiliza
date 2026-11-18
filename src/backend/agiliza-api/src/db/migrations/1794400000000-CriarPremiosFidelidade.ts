import { MigrationInterface, QueryRunner } from 'typeorm';

export class CriarPremiosFidelidade1794400000000 implements MigrationInterface {
  name = 'CriarPremiosFidelidade1794400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`premios_fidelidade\` (
        \`id\` varchar(36) NOT NULL,
        \`estabelecimento_id\` varchar(36) NOT NULL,
        \`servico_id\` varchar(36) NOT NULL,
        \`desconto\` int NOT NULL,
        \`pontos_necessarios\` int NOT NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`),
        UNIQUE INDEX \`UQ_premios_fidelidade_servico_desconto\` (\`estabelecimento_id\`, \`servico_id\`, \`desconto\`),
        CONSTRAINT \`FK_premios_fidelidade_estabelecimento\` FOREIGN KEY (\`estabelecimento_id\`)
          REFERENCES \`estabelecimentos\` (\`id\`) ON DELETE CASCADE,
        CONSTRAINT \`FK_premios_fidelidade_servico\` FOREIGN KEY (\`servico_id\`)
          REFERENCES \`servicos\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `premios_fidelidade`');
  }
}
