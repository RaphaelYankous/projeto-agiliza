const CHAVE_TOKEN = 'agiliza.token'

export async function lerToken(): Promise<string | null> {
  try {
    return localStorage.getItem(CHAVE_TOKEN)
  } catch {
    return null
  }
}

export async function salvarToken(token: string): Promise<void> {
  try {
    localStorage.setItem(CHAVE_TOKEN, token)
  } catch {
    return
  }
}

export async function removerToken(): Promise<void> {
  try {
    localStorage.removeItem(CHAVE_TOKEN)
  } catch {
    return
  }
}
