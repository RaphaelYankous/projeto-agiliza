import { useId, useState, type InputHTMLAttributes } from 'react'
import styles from './TextField.module.css'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  /** Mensagem de erro exibida abaixo do campo. */
  error?: string
}

export function TextField({ label, error, type = 'text', id, className, ...rest }: TextFieldProps) {
  const idGerado = useId()
  const inputId = id ?? idGerado
  const erroId = `${inputId}-erro`
  const ehSenha = type === 'password'
  const [senhaVisivel, setSenhaVisivel] = useState(false)

  return (
    <div className={`${styles.field} ${className ?? ''}`}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>

      <div className={`${styles.inputWrapper} ${error ? styles.hasError : ''}`}>
        <input
          id={inputId}
          type={ehSenha && senhaVisivel ? 'text' : type}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? erroId : undefined}
          {...rest}
        />

        {ehSenha && (
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setSenhaVisivel((visivel) => !visivel)}
            aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={senhaVisivel}
          >
            {senhaVisivel ? <IconeOlhoRiscado /> : <IconeOlho />}
          </button>
        )}
      </div>

      {error && (
        <span id={erroId} className={styles.error}>
          {error}
        </span>
      )}
    </div>
  )
}

// Ícones no estilo "outline" (24x24), herdam a cor do texto do botão.
function IconeOlho() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function IconeOlhoRiscado() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 8 10 8a17.6 17.6 0 0 1-2.16 3.19" />
      <path d="M6.61 6.61A17.4 17.4 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.39-1.61" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  )
}
