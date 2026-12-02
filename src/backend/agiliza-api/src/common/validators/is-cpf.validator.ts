import { ValidateBy, type ValidationOptions } from 'class-validator';
import { cpf } from 'cpf-cnpj-validator';

const FORMATO_CPF = /^(\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/;

/** Remove a máscara do CPF. Os services gravam e consultam sempre só os 11 dígitos. */
export function normalizarCpf(valor: string): string;
export function normalizarCpf(valor: string | undefined): string | undefined;
export function normalizarCpf(valor: string | undefined): string | undefined {
  return valor === undefined ? undefined : valor.replace(/\D/g, '');
}

export function cpfValido(valor: unknown): boolean {
  return typeof valor === 'string' && FORMATO_CPF.test(valor) && cpf.isValid(valor);
}

export function IsCpf(opcoes?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isCpf',
      validator: {
        validate: cpfValido,
        defaultMessage: () => 'CPF inválido.',
      },
    },
    opcoes,
  );
}
