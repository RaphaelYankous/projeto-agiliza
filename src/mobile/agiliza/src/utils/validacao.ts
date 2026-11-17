export function validarObrigatorio(valor: string): string | undefined {
  return valor.trim() === '' ? 'Campo obrigatório.' : undefined
}

export function validarEmail(email: string): string | undefined {
  if (email.trim() === '') return 'Campo obrigatório.'
  const formatoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  return formatoValido ? undefined : 'Informe um e-mail válido.'
}
