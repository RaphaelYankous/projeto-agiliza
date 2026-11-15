import { ValidateBy, type ValidationOptions } from 'class-validator';
import { cnpj } from 'cpf-cnpj-validator';

const FORMATO_CNPJ = /^[A-Za-z0-9]{12}\d{2}$/;

export function cnpjValido(valor: unknown): boolean {
  return typeof valor === 'string' && FORMATO_CNPJ.test(valor) && cnpj.isValid(valor);
}

export function IsCnpj(opcoes?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isCnpj',
      validator: {
        validate: cnpjValido,
        defaultMessage: () => 'CNPJ inválido.',
      },
    },
    opcoes,
  );
}
