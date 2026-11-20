const LIMITE_SERVICOS = 3

export function servicosVisiveis<T>(servicos: T[]): { visiveis: T[]; restantes: number } {
  return {
    visiveis: servicos.slice(0, LIMITE_SERVICOS),
    restantes: Math.max(servicos.length - LIMITE_SERVICOS, 0),
  }
}
