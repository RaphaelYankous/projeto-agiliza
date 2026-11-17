import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const API = 'http://localhost:3000/api'

export const servidor = setupServer()

export function meuEstabelecimento(estabelecimento: object | null, opcoes?: { once?: boolean }) {
  return http.get(
    `${API}/estabelecimentos/meu`,
    () =>
      estabelecimento
        ? HttpResponse.json(estabelecimento)
        : HttpResponse.json({ message: 'Você ainda não possui um estabelecimento cadastrado.' }, { status: 404 }),
    opcoes,
  )
}
