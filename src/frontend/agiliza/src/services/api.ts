import axios from 'axios'

/**
 * Instância única do axios para falar com o backend.
 * A URL base vem de VITE_API_URL (veja .env.example).
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})
