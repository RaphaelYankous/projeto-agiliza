import { MigrationInterface, QueryRunner } from "typeorm";

export class CriarTabelaTokensRedefinicaoSenha1794168126339 implements MigrationInterface {
    name = 'CriarTabelaTokensRedefinicaoSenha1794168126339'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`profissionais\` DROP FOREIGN KEY \`FK_profissionais_estabelecimento\``);
        await queryRunner.query(`ALTER TABLE \`notificacoes\` DROP FOREIGN KEY \`FK_notificacoes_usuario\``);
        await queryRunner.query(`ALTER TABLE \`profissional_servicos\` DROP FOREIGN KEY \`FK_profissional_servicos_profissional\``);
        await queryRunner.query(`ALTER TABLE \`profissional_servicos\` DROP FOREIGN KEY \`FK_profissional_servicos_servico\``);
        await queryRunner.query(`DROP INDEX \`IDX_profissional_servicos_servico\` ON \`profissional_servicos\``);
        await queryRunner.query(`CREATE TABLE \`tokens_redefinicao_senha\` (\`id\` varchar(36) NOT NULL, \`usuario_id\` varchar(36) NOT NULL, \`token_hash\` varchar(64) NOT NULL, \`expira_em\` datetime NOT NULL, \`utilizado_em\` datetime NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE INDEX \`IDX_3be005d309f56b6c460d7fb85b\` ON \`profissional_servicos\` (\`profissional_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_668a4cb7664d9d552d91585551\` ON \`profissional_servicos\` (\`servico_id\`)`);
        await queryRunner.query(`ALTER TABLE \`tokens_redefinicao_senha\` ADD CONSTRAINT \`FK_06292bce13f4d3c93c1ebe28c16\` FOREIGN KEY (\`usuario_id\`) REFERENCES \`usuarios\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`profissional_servicos\` ADD CONSTRAINT \`FK_3be005d309f56b6c460d7fb85b6\` FOREIGN KEY (\`profissional_id\`) REFERENCES \`profissionais\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE \`profissional_servicos\` ADD CONSTRAINT \`FK_668a4cb7664d9d552d91585551d\` FOREIGN KEY (\`servico_id\`) REFERENCES \`servicos\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`profissional_servicos\` DROP FOREIGN KEY \`FK_668a4cb7664d9d552d91585551d\``);
        await queryRunner.query(`ALTER TABLE \`profissional_servicos\` DROP FOREIGN KEY \`FK_3be005d309f56b6c460d7fb85b6\``);
        await queryRunner.query(`ALTER TABLE \`tokens_redefinicao_senha\` DROP FOREIGN KEY \`FK_06292bce13f4d3c93c1ebe28c16\``);
        await queryRunner.query(`DROP INDEX \`IDX_668a4cb7664d9d552d91585551\` ON \`profissional_servicos\``);
        await queryRunner.query(`DROP INDEX \`IDX_3be005d309f56b6c460d7fb85b\` ON \`profissional_servicos\``);
        await queryRunner.query(`DROP TABLE \`tokens_redefinicao_senha\``);
        await queryRunner.query(`CREATE INDEX \`IDX_profissional_servicos_servico\` ON \`profissional_servicos\` (\`servico_id\`)`);
        await queryRunner.query(`ALTER TABLE \`profissional_servicos\` ADD CONSTRAINT \`FK_profissional_servicos_servico\` FOREIGN KEY (\`servico_id\`) REFERENCES \`servicos\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`profissional_servicos\` ADD CONSTRAINT \`FK_profissional_servicos_profissional\` FOREIGN KEY (\`profissional_id\`) REFERENCES \`profissionais\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`notificacoes\` ADD CONSTRAINT \`FK_notificacoes_usuario\` FOREIGN KEY (\`usuario_id\`) REFERENCES \`usuarios\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`profissionais\` ADD CONSTRAINT \`FK_profissionais_estabelecimento\` FOREIGN KEY (\`estabelecimento_id\`) REFERENCES \`estabelecimentos\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

}
