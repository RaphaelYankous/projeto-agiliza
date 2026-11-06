import { useEffect, useId, useMemo, useRef, type ChangeEvent } from 'react'
import { Icone } from '../Icone'
import styles from './CampoFoto.module.css'

type CampoFotoProps = {
  rotulo: string
  descricao: string
  fotoAtual?: string | null
  arquivo?: File
  aoEscolher: (arquivo: File) => void
  erro?: string
}

export function CampoFoto({ rotulo, descricao, fotoAtual, arquivo, aoEscolher, erro }: CampoFotoProps) {
  const entradaRef = useRef<HTMLInputElement>(null)
  const erroId = useId()
  const previa = useMemo(() => (arquivo ? URL.createObjectURL(arquivo) : undefined), [arquivo])

  useEffect(() => {
    if (!previa) return
    return () => URL.revokeObjectURL(previa)
  }, [previa])

  const aoSelecionar = (evento: ChangeEvent<HTMLInputElement>) => {
    const escolhido = evento.target.files?.[0]
    evento.target.value = ''
    if (escolhido) aoEscolher(escolhido)
  }

  const imagem = previa ?? fotoAtual

  return (
    <div className={styles.campo}>
      {imagem ? (
        <img className={styles.foto} src={imagem} alt={descricao} />
      ) : (
        <span className={styles.semFoto} aria-hidden="true">
          <Icone nome="pessoa" tamanho={36} />
        </span>
      )}
      <button
        type="button"
        className={styles.botao}
        aria-describedby={erro ? erroId : undefined}
        onClick={() => entradaRef.current?.click()}
      >
        {rotulo}
      </button>
      <input
        ref={entradaRef}
        className={styles.entrada}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={rotulo}
        tabIndex={-1}
        onChange={aoSelecionar}
      />
      {erro && (
        <span id={erroId} className={styles.erro} role="alert">
          {erro}
        </span>
      )}
    </div>
  )
}
