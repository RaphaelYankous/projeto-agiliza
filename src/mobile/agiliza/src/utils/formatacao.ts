export function formatarPreco(valorEmCentavos: number): string {
  return (valorEmCentavos / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function doisDigitos(valor: number): string {
  return String(valor).padStart(2, '0')
}

// "Hoje, 10:30" para o dia atual; "05/09, 15:00" nos demais (com o ano se não for o atual)
export function formatarDataHora(dataIso: string, agora: Date = new Date()): string {
  const data = new Date(dataIso)
  if (Number.isNaN(data.getTime())) return ''

  const hora = `${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}`
  const mesmoDia =
    data.getFullYear() === agora.getFullYear() &&
    data.getMonth() === agora.getMonth() &&
    data.getDate() === agora.getDate()

  if (mesmoDia) return `Hoje, ${hora}`

  const dia = doisDigitos(data.getDate())
  const mes = doisDigitos(data.getMonth() + 1)
  if (data.getFullYear() === agora.getFullYear()) return `${dia}/${mes}, ${hora}`

  return `${dia}/${mes}/${data.getFullYear()}, ${hora}`
}

export function formatarDataHoraCompleta(dataIso: string): string {
  const data = new Date(dataIso)
  if (Number.isNaN(data.getTime())) return ''
  const dia = `${doisDigitos(data.getDate())}/${doisDigitos(data.getMonth() + 1)}/${data.getFullYear()}`
  return `${dia} às ${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}`
}
