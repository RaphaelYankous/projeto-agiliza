import 'reflect-metadata';
import { validate } from 'class-validator';
import { IsCpf, cpfValido, normalizarCpf } from './is-cpf.validator.js';

class ComCpf {
  @IsCpf()
  cpf: unknown;
}

describe('IsCpf', () => {
  it.each([
    ['só com números', '52998224725'],
    ['com máscara', '529.982.247-25'],
  ])('aceita CPF %s', (_, valor) => {
    expect(cpfValido(valor)).toBe(true);
  });

  it.each([
    ['com dígito verificador errado', '52998224726'],
    ['com todos os dígitos iguais', '11111111111'],
    ['com 10 dígitos', '5299822472'],
    ['com máscara incompleta', '529.982.24725'],
    ['vazio', ''],
    ['que não é texto', 52998224725],
  ])('recusa CPF %s', (_, valor) => {
    expect(cpfValido(valor)).toBe(false);
  });

  it('informa a mensagem padrão no erro de validação', async () => {
    const erros = await validate(Object.assign(new ComCpf(), { cpf: '123' }));
    expect(erros[0].constraints).toEqual({ isCpf: 'CPF inválido.' });
  });

  it('normaliza removendo a máscara', () => {
    expect(normalizarCpf('529.982.247-25')).toBe('52998224725');
    expect(normalizarCpf(undefined)).toBeUndefined();
  });
});
