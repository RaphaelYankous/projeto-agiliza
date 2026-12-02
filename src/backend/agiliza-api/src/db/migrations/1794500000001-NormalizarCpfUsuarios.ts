import { MigrationInterface, QueryRunner } from 'typeorm';

const SO_DIGITOS = "REGEXP_REPLACE(`cpf`, '[^0-9]', '')";
// CPFs de profissionais excluídos são substituídos por "excluido:<id>" e ficam como estão.
const CPF_COM_MASCARA = "`cpf` REGEXP '^[0-9]{3}[.][0-9]{3}[.][0-9]{3}-[0-9]{2}$'";

// A API passou a gravar o CPF só com dígitos. Sem normalizar os registros
// antigos, "123.456.789-09" e "12345678909" contariam como CPFs diferentes
// para o índice único.
export class NormalizarCpfUsuarios1794500000001 implements MigrationInterface {
  name = 'NormalizarCpfUsuarios1794500000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const duplicados: { cpf: string; total: number }[] = await queryRunner.query(`
      SELECT ${SO_DIGITOS} AS cpf, COUNT(*) AS total
      FROM \`usuarios\`
      WHERE \`cpf\` NOT LIKE 'excluido:%'
      GROUP BY ${SO_DIGITOS}
      HAVING COUNT(*) > 1
    `);

    if (duplicados.length > 0) {
      throw new Error(
        `Há ${duplicados.length} CPF(s) cadastrados mais de uma vez, com e sem máscara. ` +
          'Resolva as contas duplicadas antes de rodar esta migration: ' +
          duplicados.map(({ cpf }) => cpf).join(', '),
      );
    }

    await queryRunner.query(
      `UPDATE \`usuarios\` SET \`cpf\` = ${SO_DIGITOS} WHERE ${CPF_COM_MASCARA}`,
    );
  }

  public async down(): Promise<void> {
    // Irreversível de propósito: a máscara original não é guardada e não faz falta.
  }
}
