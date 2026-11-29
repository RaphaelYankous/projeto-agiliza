import { Link } from 'react-router'
import { Cartao } from '../../components/Cartao'
import { Icone } from '../../components/Icone'
import { useAuth } from '../../contexts/AuthContext'
import { CAMINHO_PERFIL } from '../../routes/caminhoPerfil'
import { EMAIL_SUPORTE, WHATSAPP_SUPORTE_EXIBICAO, linkEmail, linkWhatsApp } from './contato'
import styles from './FaleConosco.module.css'

export function FaleConosco() {
  const { usuario } = useAuth()
  const caminhoPerfil = usuario ? CAMINHO_PERFIL[usuario.perfil] : undefined

  return (
    <section className={styles.pagina}>
      {caminhoPerfil && (
        <Link to={caminhoPerfil} className={styles.voltar}>
          <Icone nome="voltar" tamanho={16} />
          Voltar ao perfil
        </Link>
      )}

      <header className={styles.cabecalho}>
        <h1 className={styles.titulo}>Fale Conosco</h1>
        <p className={styles.instrucao}>
          Tem alguma dúvida, sugestão ou problema? Escolha um canal e fale com a equipe do Agiliza.
        </p>
      </header>

      <ul className={styles.canais}>
        <li>
          <Cartao
            midia={<span className={styles.icone} aria-hidden="true"><Icone nome="email" tamanho={28} /></span>}
            titulo="E-mail"
            rodape={<a className={styles.acao} href={linkEmail()}>Enviar e-mail</a>}
          >
            <p className={styles.valor}>{EMAIL_SUPORTE}</p>
            <p className={styles.detalhe}>Abre o seu app de e-mail com o assunto já preenchido.</p>
          </Cartao>
        </li>
        <li>
          <Cartao
            midia={<span className={styles.icone} aria-hidden="true"><Icone nome="whatsapp" tamanho={28} /></span>}
            titulo="WhatsApp"
            rodape={
              <a className={styles.acao} href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
                Conversar no WhatsApp
              </a>
            }
          >
            <p className={styles.valor}>{WHATSAPP_SUPORTE_EXIBICAO}</p>
            <p className={styles.detalhe}>Abre uma conversa com a equipe em uma nova aba.</p>
          </Cartao>
        </li>
      </ul>
    </section>
  )
}
