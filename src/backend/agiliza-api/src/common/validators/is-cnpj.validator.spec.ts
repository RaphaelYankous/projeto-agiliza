import 'reflect-metadata';
import { validate } from 'class-validator';
import { IsCnpj, cnpjValido } from './is-cnpj.validator.js';

class ComCnpj {
  @IsCnpj()
  cnpj: unknown;
}

describe('IsCnpj', () => {
  it.each([
    ['alfanumérico oficial da Receita', '12ABC34501DE35'],
    ['alfanumérico em minúsculas', '12abc34501de35'],
    ['só com números', '81847284000158'],
  ])('aceita CNPJ %s', (_, valor) => {
    expect(cnpjValido(valor)).toBe(true);
  });

  it.each([
    ['com máscara', '81.847.284/0001-58'],
    ['com espaço', '12ABC 34501DE35'],
    ['com 13 caracteres', '8184728400015'],
    ['com 15 caracteres', '818472840001580'],
    ['com letra no dígito verificador', '12ABC34501DE3A'],
    ['com dígito verificador errado', '81847284000159'],
    ['com todos os caracteres iguais', '00000000000000'],
    ['vazio', ''],
    ['que não é texto', 81847284000158],
  ])('recusa CNPJ %s', (_, valor) => {
    expect(cnpjValido(valor)).toBe(false);
  });

  it('devolve uma única mensagem "CNPJ inválido."', async () => {
    const objeto = Object.assign(new ComCnpj(), { cnpj: '81.847.284/0001-59' });

    const [erro] = await validate(objeto);

    expect(erro.constraints).toEqual({ isCnpj: 'CNPJ inválido.' });
  });
});
