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
