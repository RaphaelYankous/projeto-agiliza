import { create, isAxiosError } from 'axios'

export const api = create({
  baseURL: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

let tokenAtual: string | null = null
let avisarSessaoExpirada: (() => void) | null = null

export function definirToken(token: string | null): void {
  tokenAtual = token
}

export function aoSessaoExpirar(callback: () => void): () => void {
  avisarSessaoExpirada = callback
  return () => {
    if (avisarSessaoExpirada === callback) avisarSessaoExpirada = null
  }
}

api.interceptors.request.use((config) => {
  if (tokenAtual) config.headers.Authorization = `Bearer ${tokenAtual}`
  return config
})

api.interceptors.response.use(undefined, (erro: unknown) => {
  if (
    isAxiosError(erro) &&
    erro.response?.status === 401 &&
    erro.config?.headers?.Authorization &&
    erro.config.url !== '/auth/login'
  ) {
    avisarSessaoExpirada?.()
  }
  return Promise.reject(erro)
})
