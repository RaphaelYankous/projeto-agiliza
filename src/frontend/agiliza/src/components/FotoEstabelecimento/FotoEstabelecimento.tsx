import { useState } from 'react'
import { urlFotoEstabelecimento } from '../../services/estabelecimentoService'
import styles from './FotoEstabelecimento.module.css'

type FotoEstabelecimentoProps = {
  id: string
  nome: string
  fotoAtualizadaEm?: string | null
  src?: string | null
  className?: string
  alt?: string
  carregamento?: 'lazy' | 'eager'
  tamanhoIcone?: number
}

// Tons sóbrios para as capas geradas (claro e escuro usam o mesmo tom com opacidades diferentes).
const TONS = ['#2b5866', '#6b4f7a', '#7a5a3a', '#3f6b4f', '#7a3f4a', '#4a5a7a']

function indiceTom(nome: string) {
  let soma = 0
  for (const letra of nome) soma = (soma * 31 + letra.charCodeAt(0)) >>> 0
  return soma % TONS.length
}

function iniciais(nome: string) {
  const palavras = nome
    .replace(/[^\p{L}\s]/gu, ' ')
    .split(/\s+/)
    .filter((p) => p.length > 2 || /^\p{Lu}/u.test(p))
  return ((palavras[0]?.[0] ?? '') + (palavras[1]?.[0] ?? '')).toUpperCase() || nome.slice(0, 1).toUpperCase()
}

export function FotoEstabelecimento({
  id,
  nome,
  fotoAtualizadaEm,
  src,
  className,
  alt = `Foto de ${nome}`,
  carregamento,
  tamanhoIcone = 24,
}: FotoEstabelecimentoProps) {
  const url = src ?? urlFotoEstabelecimento(id, fotoAtualizadaEm)
  const [urlComFalha, setUrlComFalha] = useState<string | null>(null)
  const classes = (base: string) => [styles.base, base, className].filter(Boolean).join(' ')

  if (!url || urlComFalha === url) {
    // Sem foto: capa com as iniciais num tom fixo por nome (sem ícone genérico).
    return (
      <span
        className={classes(styles.semFoto)}
        style={{ ['--tom' as string]: TONS[indiceTom(nome)], fontSize: Math.max(14, tamanhoIcone) }}
        aria-hidden="true"
        data-testid="capa-gerada"
      >
        {iniciais(nome)}
      </span>
    )
  }

  return (
    <img
      className={classes(styles.foto)}
      src={url}
      alt={alt}
      loading={carregamento}
      onError={() => setUrlComFalha(url)}
    />
  )
}
