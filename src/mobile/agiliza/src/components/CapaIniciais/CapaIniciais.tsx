import { Text } from 'react-native'
import { useTema } from '@/contexts/TemaContext'
import { fontes } from '@/styles/tema'

// Tons sóbrios para as capas sem foto (os mesmos do web).
const TONS = ['#2b5866', '#6b4f7a', '#7a5a3a', '#3f6b4f', '#7a3f4a', '#4a5a7a']

function indiceTom(nome: string) {
  let soma = 0
  for (const letra of nome) soma = (soma * 31 + letra.charCodeAt(0)) >>> 0
  return soma % TONS.length
}

/** Mistura a cor do tom com o fundo (claro ou escuro), como o color-mix do web. */
function misturar(hex: string, fundo: string, proporcao: number) {
  const canal = (cor: string, i: number) => parseInt(cor.slice(1 + i * 2, 3 + i * 2), 16)
  const valor = [0, 1, 2].map((i) => Math.round(canal(hex, i) * proporcao + canal(fundo, i) * (1 - proporcao)))
  return `#${valor.map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

export function iniciaisDoNome(nome: string) {
  const palavras = nome
    .replace(/[^\p{L}\s]/gu, ' ')
    .split(/\s+/)
    .filter((p) => p.length > 2 || /^\p{Lu}/u.test(p))
  return ((palavras[0]?.[0] ?? '') + (palavras[1]?.[0] ?? '')).toUpperCase() || nome.slice(0, 1).toUpperCase()
}

/** Cores de fundo e de texto da capa gerada para um nome. */
export function useTomDaCapa(nome: string) {
  const { escuro } = useTema()
  const tom = TONS[indiceTom(nome)]
  return escuro
    ? { fundo: misturar(tom, '#111d22', 0.35), texto: misturar(tom, '#ffffff', 0.25) }
    : { fundo: misturar(tom, '#ffffff', 0.14), texto: tom }
}

/** Iniciais do estabelecimento, usadas quando não há foto (sem ícone genérico). */
export function CapaIniciais({ nome, tamanho }: { nome: string; tamanho: number }) {
  const { texto } = useTomDaCapa(nome)
  return (
    <Text testID="capa-iniciais" style={{ fontFamily: fontes.seminegrito, fontSize: tamanho, letterSpacing: 0.5, color: texto }}>
      {iniciaisDoNome(nome)}
    </Text>
  )
}
