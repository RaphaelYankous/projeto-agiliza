export function descontoPorExtenso(desconto: number): string {
  return `${desconto}% de desconto`
}

export function pontos(quantidade: number): string {
  return `${quantidade} pts`
}

export function faltamPontos(saldo: number, pontosNecessarios: number): number {
  return Math.max(pontosNecessarios - saldo, 0)
}
