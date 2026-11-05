import styles from './AvisoSemEstabelecimento.module.css'

export function AvisoSemEstabelecimento() {
  return (
    <div className={styles.aviso} role="status">
      <p className={styles.mensagem}>
        Você ainda não possui um estabelecimento. Cadastre um estabelecimento antes de cadastrar
        profissionais.
      </p>
      <span className={styles.link} aria-disabled="true">
        Cadastrar estabelecimento
      </span>
    </div>
  )
}
