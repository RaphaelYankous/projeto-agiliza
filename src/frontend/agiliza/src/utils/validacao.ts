import { somenteDigitos } from './mascaras'

// Cada função devolve a mensagem de erro, ou `undefined` quando o valor é válido.

export const SENHA_TAMANHO_MINIMO = 6

export function validarObrigatorio(valor: string): string | undefined {
  return valor.trim() === '' ? 'Campo obrigatório.' : undefined
}

export function validarEmail(email: string): string | undefined {
  if (email.trim() === '') return 'Campo obrigatório.'
  const formatoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  return formatoValido ? undefined : 'Informe um e-mail válido.'
}

/** Confere os dois dígitos verificadores do CPF. */
export function cpfValido(cpf: string): boolean {
  const digitos = somenteDigitos(cpf)
  if (digitos.length !== 11) return false
  // Sequências como 111.111.111-11 passam na conta, mas não são CPFs válidos.
  if (/^(\d)\1{10}$/.test(digitos)) return false

  const calcularDigito = (base: string) => {
    const pesoInicial = base.length + 1
    const soma = [...base].reduce(
      (total, digito, indice) => total + Number(digito) * (pesoInicial - indice),
      0,
    )
    const resto = (soma * 10) % 11
    return resto === 10 ? 0 : resto
  }

  const primeiro = calcularDigito(digitos.slice(0, 9))
  const segundo = calcularDigito(digitos.slice(0, 10))
  return primeiro === Number(digitos[9]) && segundo === Number(digitos[10])
}

export function validarCpf(cpf: string): string | undefined {
  if (cpf.trim() === '') return 'Campo obrigatório.'
  return cpfValido(cpf) ? undefined : 'Informe um CPF válido.'
}

/** Aceita fixo (10 dígitos) ou celular (11 dígitos), contando o DDD. */
export function validarTelefone(telefone: string): string | undefined {
  if (telefone.trim() === '') return 'Campo obrigatório.'
  const tamanho = somenteDigitos(telefone).length
  return tamanho === 10 || tamanho === 11 ? undefined : 'Informe um telefone completo com DDD.'
}

export function validarSenha(senha: string): string | undefined {
  if (senha === '') return 'Campo obrigatório.'
  return senha.length >= SENHA_TAMANHO_MINIMO
    ? undefined
    : `A senha deve ter pelo menos ${SENHA_TAMANHO_MINIMO} caracteres.`
}

export function validarConfirmacaoSenha(senha: string, confirmacao: string): string | undefined {
  if (confirmacao === '') return 'Campo obrigatório.'
  return senha === confirmacao ? undefined : 'As senhas não coincidem.'
}
