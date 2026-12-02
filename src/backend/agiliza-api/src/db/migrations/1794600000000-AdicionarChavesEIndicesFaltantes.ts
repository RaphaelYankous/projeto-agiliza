import { MigrationInterface, QueryRunner } from 'typeorm';

// - servicos.estabelecimento_id não tinha FK nem índice: dava para deixar
//   serviços órfãos e toda listagem por estabelecimento varria a tabela.
// - O cron de conclusão filtra agendamentos por status e data_hora_fim a cada
//   30 minutos; sem índice, cada execução varre a tabela inteira.
export class AdicionarChavesEIndicesFaltantes1794600000000 implements MigrationInterface {
  name = 'AdicionarChavesEIndicesFaltantes1794600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const [{ orfaos }]: { orfaos: string | number }[] = await queryRunner.query(`
      SELECT COUNT(*) AS orfaos
      FROM \`servicos\` s
      LEFT JOIN \`estabelecimentos\` e ON e.\`id\` = s.\`estabelecimento_id\`
      WHERE e.\`id\` IS NULL
    `);
    if (Number(orfaos) > 0) {
      throw new Error(
        `Há ${orfaos} serviço(s) apontando para estabelecimentos que não existem. ` +
          'Apague-os ou corrija o estabelecimento_id antes de rodar esta migration.',
      );
    }

    await queryRunner.query(
      'CREATE INDEX `IDX_servicos_estabelecimento` ON `servicos` (`estabelecimento_id`)',
    );
    await queryRunner.query(`
      ALTER TABLE \`servicos\`
      ADD CONSTRAINT \`FK_servicos_estabelecimento\`
      FOREIGN KEY (\`estabelecimento_id\`) REFERENCES \`estabelecimentos\`(\`id\`)
      ON DELETE CASCADE ON UPDATE NO ACTION
    `);
    await queryRunner.query(
      'CREATE INDEX `IDX_agendamentos_status_fim` ON `agendamentos` (`status`, `data_hora_fim`)',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX `IDX_agendamentos_status_fim` ON `agendamentos`');
    await queryRunner.query(
      'ALTER TABLE `servicos` DROP FOREIGN KEY `FK_servicos_estabelecimento`',
    );
    await queryRunner.query('DROP INDEX `IDX_servicos_estabelecimento` ON `servicos`');
  }
}
