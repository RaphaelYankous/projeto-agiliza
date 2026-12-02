export async function lerPreferencia(chave: string): Promise<string | null> {
  try {
    return localStorage.getItem(chave)
  } catch {
    return null
  }
}

export async function salvarPreferencia(chave: string, valor: string): Promise<void> {
  try {
    localStorage.setItem(chave, valor)
  } catch {
    return
  }
}
