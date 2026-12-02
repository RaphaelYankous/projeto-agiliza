import { getItemAsync, setItemAsync } from 'expo-secure-store'

// Preferências simples do app (ex.: tema). Falhas são silenciosas: a escolha vale só na sessão.
export async function lerPreferencia(chave: string): Promise<string | null> {
  try {
    return await getItemAsync(chave)
  } catch {
    return null
  }
}

export async function salvarPreferencia(chave: string, valor: string): Promise<void> {
  try {
    await setItemAsync(chave, valor)
  } catch {
    return
  }
}
