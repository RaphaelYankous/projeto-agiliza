import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store'

const CHAVE_TOKEN = 'agiliza.token'

export async function lerToken(): Promise<string | null> {
  try {
    return await getItemAsync(CHAVE_TOKEN)
  } catch {
    return null
  }
}

export async function salvarToken(token: string): Promise<void> {
  await setItemAsync(CHAVE_TOKEN, token)
}

export async function removerToken(): Promise<void> {
  try {
    await deleteItemAsync(CHAVE_TOKEN)
  } catch {
    return
  }
}
