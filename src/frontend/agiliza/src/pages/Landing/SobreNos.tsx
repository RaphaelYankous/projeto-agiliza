import { Icone } from '../../components/Icone'
import { NUMEROS_SETOR, SOBRE_NOS } from './conteudo'
import styles from './Landing.module.css'

// Os números do setor só interessam a quem tem um estabelecimento.
export function SobreNos({ mostrarNumeros }: { mostrarNumeros: boolean }) {
  return (
    <section id="sobre" className={styles.sobre} aria-labelledby="titulo-sobre">
      <div className={styles.container}>
        <div className={styles.sobreGrade}>
          <div>
            <p className={styles.rotuloSecao}>Sobre nós</p>
            <h2 id="titulo-sobre" className={styles.tituloSecao}>
              {SOBRE_NOS.titulo}
            </h2>
            {SOBRE_NOS.paragrafos.map((paragrafo) => (
              <p key={paragrafo} className={styles.textoSobre}>
                {paragrafo}
              </p>
            ))}
          </div>

          <div className={styles.missao}>
            <p className={styles.rotuloSecao}>Nossa missão</p>
            <blockquote>{SOBRE_NOS.missao}</blockquote>
            <ul className={styles.valores}>
              {SOBRE_NOS.valores.map((valor) => (
                <li key={valor.titulo}>
                  <span className={styles.iconeValor}>
                    <Icone nome={valor.icone} tamanho={20} />
                  </span>
                  <div>
                    <h3>{valor.titulo}</h3>
                    <p>{valor.texto}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {mostrarNumeros && (
          <div className={styles.numeros}>
            <p className={styles.rotuloNumeros}>Um mercado que não para de crescer</p>
            <dl>
              {NUMEROS_SETOR.itens.map((item) => (
                <div key={item.valor}>
                  <dt>{item.valor}</dt>
                  <dd>{item.texto}</dd>
                </div>
              ))}
            </dl>
            <p className={styles.fonte}>{NUMEROS_SETOR.fonte}</p>
          </div>
        )}
      </div>
    </section>
  )
}
