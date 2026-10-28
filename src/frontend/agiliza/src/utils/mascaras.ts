/** Remove tudo que não for dígito: "123.456.789-09" -> "12345678909". */
export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, '')
}

/** Formata enquanto o usuário digita: "12345678909" -> "123.456.789-09". */
export function mascararCpf(valor: string): string {
  const digitos = somenteDigitos(valor).slice(0, 11)
  return digitos
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2')
}

/**
 * Formata enquanto o usuário digita:
 * "31999990000" -> "(31) 99999-0000" (celular) e "3133334444" -> "(31) 3333-4444" (fixo).
 */
export function mascararTelefone(valor: string): string {
  const digitos = somenteDigitos(valor).slice(0, 11)
  if (digitos.length === 0) return ''
  if (digitos.length <= 2) return `(${digitos}`

  const ddd = digitos.slice(0, 2)
  const numero = digitos.slice(2)
  const tamanhoPrimeiraParte = digitos.length === 11 ? 5 : 4

  if (numero.length <= tamanhoPrimeiraParte) return `(${ddd}) ${numero}`
  return `(${ddd}) ${numero.slice(0, tamanhoPrimeiraParte)}-${numero.slice(tamanhoPrimeiraParte)}`
}
