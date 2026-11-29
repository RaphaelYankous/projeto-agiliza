export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, '')
}

export function mascararCpf(valor: string): string {
  const digitos = somenteDigitos(valor).slice(0, 11)
  return digitos
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2')
}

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

export function mascararMoeda(valor: string): string {
  const digitos = somenteDigitos(valor).slice(0, 10)
  if (digitos === '') return ''
  return (Number(digitos) / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function mascararInteiro(valor: string, tamanhoMaximo = 6): string {
  return somenteDigitos(valor).slice(0, tamanhoMaximo)
}

export function somenteAlfanumericos(valor: string): string {
  return valor.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function mascararCnpj(valor: string): string {
  const caracteres = somenteAlfanumericos(valor).slice(0, 14)
  return caracteres
    .replace(/^([A-Z0-9]{2})([A-Z0-9])/, '$1.$2')
    .replace(/^([A-Z0-9]{2})\.([A-Z0-9]{3})([A-Z0-9])/, '$1.$2.$3')
    .replace(/\.([A-Z0-9]{3})([A-Z0-9])/, '.$1/$2')
    .replace(/([A-Z0-9]{4})([A-Z0-9]{1,2})$/, '$1-$2')
}

// Aceita o sinal negativo, dígitos e o separador decimal em ponto ou vírgula
// (o teclado numérico de alguns aparelhos traz a vírgula no lugar do ponto).
export function mascararCoordenada(valor: string): string {
  const negativo = valor.trimStart().startsWith('-')
  const corpo = valor.replace(/[^\d.,]/g, '').replace(/,/g, '.')
  const [inteiro = '', ...partes] = corpo.split('.')
  const sinal = negativo ? '-' : ''
  return partes.length > 0 ? `${sinal}${inteiro}.${partes.join('')}` : `${sinal}${inteiro}`
}
