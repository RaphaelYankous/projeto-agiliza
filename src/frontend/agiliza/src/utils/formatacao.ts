export function formatarPreco(valorEmCentavos: number): string {
  return (valorEmCentavos / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export function formatarDistancia(distanciaKm: number): string {
  if (distanciaKm < 1) {
    const metros = Math.max(1, Math.round(distanciaKm * 1000))
    return `${metros} m`
  }
  return `${distanciaKm.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km`
}

export function formatarNota(nota: number): string {
  return nota.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

// "Hoje, 10:30" para o dia atual; "05/09, 15:00" nos demais (com o ano se não for o atual)
export function formatarDataHora(dataIso: string, agora: Date = new Date()): string {
  const data = new Date(dataIso)
  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  if (data.toDateString() === agora.toDateString()) return `Hoje, ${hora}`

  const mesmoAno = data.getFullYear() === agora.getFullYear()
  const dia = data.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    ...(mesmoAno ? {} : { year: 'numeric' }),
  })
  return `${dia}, ${hora}`
}

function doisDigitos(valor: number): string {
  return String(valor).padStart(2, '0')
}

export function formatarData(dataIso: string): string {
  const data = new Date(dataIso)
  if (Number.isNaN(data.getTime())) return ''
  return `${doisDigitos(data.getDate())}/${doisDigitos(data.getMonth() + 1)}/${data.getFullYear()}`
}

export function formatarDataHoraCompleta(dataIso: string): string {
  const data = new Date(dataIso)
  if (Number.isNaN(data.getTime())) return ''
  const dia = formatarData(dataIso)
  return `${dia} às ${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}`
}

// "agora", "há 5 min", "há 2 h", "ontem", "há 3 dias" ou a data curta para mais de uma semana.
export function formatarTempoRelativo(dataIso: string, agora: Date = new Date()): string {
  const data = new Date(dataIso)
  if (Number.isNaN(data.getTime())) return ''
  const minutos = Math.floor((agora.getTime() - data.getTime()) / 60_000)
  if (minutos < 1) return 'agora'
  if (minutos < 60) return `há ${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `há ${horas} h`
  const dias = Math.floor(horas / 24)
  if (dias === 1) return 'ontem'
  if (dias < 7) return `há ${dias} dias`
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

// 3248500 centavos -> "R$ 32,5 mil" (para eixos e cartões compactos).
export function formatarPrecoCompacto(valorEmCentavos: number): string {
  return (valorEmCentavos / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    notation: 'compact',
    maximumFractionDigits: 1,
  })
}
