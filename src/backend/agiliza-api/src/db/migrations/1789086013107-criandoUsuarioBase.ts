import { MigrationInterface, QueryRunner } from "typeorm";

export class CriandoUsuarioBase1789086013107 implements MigrationInterface {
    name = 'CriandoUsuarioBase1789086013107'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`usuarios\` (\`id\` int NOT NULL AUTO_INCREMENT, \`email\` varchar(255) NOT NULL, \`nome\` varchar(255) NOT NULL, \`sobrenome\` varchar(255) NOT NULL, \`senha\` varchar(255) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`usuarios\``);
    }

}
