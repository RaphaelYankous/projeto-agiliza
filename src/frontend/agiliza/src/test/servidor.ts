import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const API = 'http://localhost:3000/api'

// Respostas padrão (vazias) dos endpoints que vários componentes consultam de fundo.
// Cada teste pode sobrescrever com servidor.use(...).
const AVALIACOES_VAZIAS = { media: null, total: 0, distribuicao: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, pagina: 1, limite: 5, itens: [] }

export const servidor = setupServer(
  http.get(`${API}/estabelecimentos/:id/avaliacoes`, () => HttpResponse.json(AVALIACOES_VAZIAS)),
  http.get(`${API}/notificacoes/nao-lidas/contagem`, () => HttpResponse.json({ total: 0 })),
  http.get(`${API}/favoritos`, () => HttpResponse.json([])),
  http.get(`${API}/minha-agenda/estatisticas`, () => HttpResponse.json({}, { status: 404 })),
  http.get(`${API}/agendamentos/meus/recentes`, () => HttpResponse.json([])),
  http.get(`${API}/estabelecimentos/categorias`, () => HttpResponse.json([
    { valor: 'cabelo', rotulo: 'Cabelo' },
    { valor: 'barba', rotulo: 'Barba' },
    { valor: 'unhas', rotulo: 'Unhas' },
    { valor: 'estetica', rotulo: 'Estética' },
    { valor: 'maquiagem', rotulo: 'Maquiagem' },
  ])),
)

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
