import { somenteDigitos } from './mascaras'

export const SENHA_TAMANHO_MINIMO = 6

export function validarObrigatorio(valor: string): string | undefined {
  return valor.trim() === '' ? 'Campo obrigatório.' : undefined
}

export function validarEmail(email: string): string | undefined {
  if (email.trim() === '') return 'Campo obrigatório.'
  const formatoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  return formatoValido ? undefined : 'Informe um e-mail válido.'
}

export function cpfValido(cpf: string): boolean {
  const digitos = somenteDigitos(cpf)
  if (digitos.length !== 11) return false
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

const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp']
const TAMANHO_MAXIMO_FOTO = 2 * 1024 * 1024

export function validarArquivoFoto(arquivo: File): string | undefined {
  return TIPOS_FOTO.includes(arquivo.type) && arquivo.size <= TAMANHO_MAXIMO_FOTO
    ? undefined
    : 'Escolha uma imagem JPG, PNG ou WebP de até 2 MB.'
}
