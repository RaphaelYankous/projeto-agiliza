import { Link, useSearchParams } from 'react-router'
import capturaCliente from '../../assets/landing/agendamento-cliente.jpg'
import capturaGestor from '../../assets/landing/painel-gestor.jpg'
import { BotaoTema } from '../../components/BotaoTema'
import { Icone } from '../../components/Icone'
import { Marca } from '../../components/Marca'
import { SegmentedControl } from '../../components/SegmentedControl'
import { lerPerfilCadastro, type PerfilCadastro } from '../../services/cadastroService'
import { CONTEUDO_LANDING, OPCOES_PERFIL_LANDING } from './conteudo'
import { MiniVisual } from './Mockups'
import { SobreNos } from './SobreNos'
import styles from './Landing.module.css'

const NAVEGACAO = [
  { href: '#recursos', texto: 'Recursos' },
  { href: '#como-funciona', texto: 'Como funciona' },
  { href: '#sobre', texto: 'Sobre nós' },
  { href: '#perguntas', texto: 'Perguntas' },
]

export function Landing() {
  const [searchParams, setSearchParams] = useSearchParams()
  const perfil = lerPerfilCadastro(searchParams.get('perfil'))
  const conteudo = CONTEUDO_LANDING[perfil]
  const linkCadastro = `/cadastro?perfil=${perfil}`

  const trocarPerfil = (novo: PerfilCadastro) => setSearchParams({ perfil: novo }, { replace: true })

  return (
    <div className={styles.pagina}>
      <header className={styles.cabecalho}>
        <div className={`${styles.container} ${styles.cabecalhoConteudo}`}>
          <Link to="/" className={styles.logo} aria-label="Agiliza">
            <Marca tamanho={28} />
          </Link>
          <nav className={styles.navegacao} aria-label="Seções da página">
            {NAVEGACAO.map((item) => (
              <a key={item.href} href={item.href}>
                {item.texto}
              </a>
            ))}
          </nav>
          <nav className={styles.acoesCabecalho} aria-label="Acesso">
            <BotaoTema />
            <Link to="/login" className={`${styles.botao} ${styles.botaoFantasma}`}>
              Entrar
            </Link>
            <Link to={linkCadastro} className={`${styles.botao} ${styles.botaoPrimario}`}>
              Criar conta
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={`${styles.container} ${styles.heroGrade}`}>
            <div className={styles.heroTexto}>
              <div className={styles.seletor}>
                <SegmentedControl
                  ariaLabel="Para quem é o Agiliza"
                  options={OPCOES_PERFIL_LANDING}
                  value={perfil}
                  onChange={trocarPerfil}
                />
              </div>
              <p className={styles.rotuloHero}>{conteudo.rotulo}</p>
              <h1 className={styles.titulo}>
                {conteudo.titulo} <span className={styles.destaque}>{conteudo.destaque}</span>
              </h1>
              <p className={styles.chamada}>{conteudo.chamada}</p>
              <div className={styles.acoesHero}>
                <Link to={linkCadastro} className={`${styles.botao} ${styles.botaoPrimario} ${styles.botaoGrande}`}>
                  Criar conta grátis
                  <Icone nome="seta-avancar" tamanho={18} />
                </Link>
                <a href="#como-funciona" className={`${styles.botao} ${styles.botaoFantasma} ${styles.botaoGrande}`}>
                  Ver como funciona
                </a>
              </div>
              <ul className={styles.garantias}>
                {conteudo.garantias.map((garantia) => (
                  <li key={garantia}>
                    <Icone nome="confirmar" tamanho={16} />
                    {garantia}
                  </li>
                ))}
              </ul>
            </div>

            <figure className={styles.heroVisual}>
              <div className={styles.quadro}>
                <div className={styles.quadroBarra} aria-hidden="true">
                  <i /><i /><i />
                  <span>agiliza.app{perfil === 'gestor' ? '/gestor' : '/estabelecimentos'}</span>
                </div>
                <img
                  key={perfil}
                  src={perfil === 'gestor' ? capturaGestor : capturaCliente}
                  alt={perfil === 'gestor' ? 'Prévia do painel do gestor' : 'Prévia do app para clientes'}
                  width={1440}
                  height={900}
                />
              </div>
            </figure>
          </div>
        </section>

        <section className={styles.secao} aria-labelledby="titulo-antes-depois">
          <div className={styles.container}>
            <p className={styles.rotuloSecao}>Por que mudar</p>
            <h2 id="titulo-antes-depois" className={styles.tituloSecao}>
              O que muda com o Agiliza
            </h2>
            <div className={styles.comparacao}>
              <div className={styles.colunaAntes}>
                <h3>Sem o Agiliza</h3>
                <ul>
                  {conteudo.antesDepois.map((item) => (
                    <li key={item.antes}>
                      <Icone nome="fechar" tamanho={16} />
                      {item.antes}
                    </li>
                  ))}
                </ul>
              </div>
              <div className={styles.colunaDepois}>
                <h3>Com o Agiliza</h3>
                <ul>
                  {conteudo.antesDepois.map((item) => (
                    <li key={item.depois}>
                      <Icone nome="confirmar" tamanho={16} />
                      {item.depois}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="recursos" className={`${styles.secao} ${styles.secaoClara}`} aria-labelledby="titulo-recursos">
          <div className={styles.container}>
            <p className={styles.rotuloSecao}>Recursos</p>
            <h2 id="titulo-recursos" className={styles.tituloSecao}>
              {conteudo.tituloRecursos}
            </h2>
            <ul className={styles.bento}>
              <li className={`${styles.cartao} ${styles.cartaoPrincipal}`}>
                <span className={styles.iconeCartao}>
                  <Icone nome={conteudo.recursoPrincipal.icone} tamanho={22} />
                </span>
                <h3>{conteudo.recursoPrincipal.titulo}</h3>
                <p>{conteudo.recursoPrincipal.texto}</p>
                <div className={styles.visualCartao}>
                  <MiniVisual perfil={perfil} />
                </div>
              </li>
              {conteudo.recursos.map((recurso) => (
                <li key={recurso.titulo} className={styles.cartao}>
                  <span className={styles.iconeCartao}>
                    <Icone nome={recurso.icone} tamanho={22} />
                  </span>
                  <h3>{recurso.titulo}</h3>
                  <p>{recurso.texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="como-funciona" className={styles.secao} aria-labelledby="titulo-passos">
          <div className={styles.container}>
            <p className={styles.rotuloSecao}>Em 3 passos</p>
            <h2 id="titulo-passos" className={styles.tituloSecao}>
              Como funciona
            </h2>
            <ol className={styles.linhaTempo}>
              {conteudo.passos.map((passo, indice) => (
                <li key={passo.titulo}>
                  <span className={styles.numeroPasso} aria-hidden="true">
                    {String(indice + 1).padStart(2, '0')}
                  </span>
                  <h3>{passo.titulo}</h3>
                  <p>{passo.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {conteudo.plano && (
          <section className={`${styles.secao} ${styles.secaoClara}`} aria-labelledby="titulo-plano">
            <div className={`${styles.container} ${styles.planoGrade}`}>
              <div>
                <p className={styles.rotuloSecao}>Preço</p>
                <h2 id="titulo-plano" className={styles.tituloSecao}>
                  Comece sem pagar nada
                </h2>
                <p className={styles.textoPlano}>
                  Sem mensalidade, sem cartão de crédito e sem limite de profissionais. Cadastre seu estabelecimento
                  e comece a receber agendamentos hoje.
                </p>
              </div>
              <article className={styles.plano} aria-label={`Plano ${conteudo.plano.nome}`}>
                <span className={styles.seloPlano}>{conteudo.plano.selo}</span>
                <h3>{conteudo.plano.nome}</h3>
                <p className={styles.preco}>
                  {conteudo.plano.preco}
                  <span>/mês</span>
                </p>
                <p className={styles.descricaoPlano}>{conteudo.plano.descricao}</p>
                <ul className={styles.itensPlano}>
                  {conteudo.plano.itens.map((item) => (
                    <li key={item}>
                      <Icone nome="confirmar" tamanho={18} />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link to={linkCadastro} className={`${styles.botao} ${styles.botaoPrimario} ${styles.botaoGrande}`}>
                  Criar conta
                </Link>
              </article>
            </div>
          </section>
        )}

        <SobreNos mostrarNumeros={perfil === 'gestor'} />

        <section id="perguntas" className={styles.secao} aria-labelledby="titulo-perguntas">
          <div className={`${styles.container} ${styles.faqGrade}`}>
            <div>
              <p className={styles.rotuloSecao}>Dúvidas</p>
              <h2 id="titulo-perguntas" className={styles.tituloSecao}>
                Perguntas frequentes
              </h2>
              <p className={styles.textoFaq}>
                As respostas mudam conforme o perfil escolhido no topo da página.
              </p>
              <aside className={styles.cartaoProfissional} aria-labelledby="titulo-profissional">
                <span className={styles.iconeProfissional}>
                  <Icone nome="tesoura" tamanho={20} />
                </span>
                <div>
                  <h3 id="titulo-profissional">É profissional?</h3>
                  <p>
                    Você não precisa criar conta. O gestor do estabelecimento cadastra o seu acesso: é só entrar
                    com o e-mail e a senha que ele passou.
                  </p>
                  <Link to="/login" className={styles.link}>
                    Entrar como profissional
                    <Icone nome="seta-avancar" tamanho={16} />
                  </Link>
                </div>
              </aside>
            </div>
            <div className={styles.perguntas}>
              {conteudo.perguntas.map((item) => (
                <details key={item.pergunta} className={styles.pergunta}>
                  <summary>
                    {item.pergunta}
                    <Icone nome="seta-baixo" />
                  </summary>
                  <p>{item.resposta}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.chamadaFinal} aria-labelledby="titulo-chamada-final">
          <div className={styles.container}>
            <h2 id="titulo-chamada-final">{conteudo.chamadaFinal.titulo}</h2>
            <p>{conteudo.chamadaFinal.texto}</p>
            <Link to={linkCadastro} className={`${styles.botao} ${styles.botaoPrimario} ${styles.botaoGrande}`}>
              Criar conta
              <Icone nome="seta-avancar" tamanho={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className={styles.rodape}>
        <div className={`${styles.container} ${styles.rodapeGrade}`}>
          <div className={styles.rodapeMarca}>
            <Marca tamanho={26} />
            <p>Agende seu horário em segundos.</p>
          </div>
          <nav aria-label="Produto">
            <h2>Produto</h2>
            <ul>
              {NAVEGACAO.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.texto}</a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Acesso ao Agiliza">
            <h2>Acesso</h2>
            <ul>
              <li>
                <Link to="/login">Entrar</Link>
              </li>
              <li>
                <Link to="/cadastro?perfil=cliente">Conta de cliente</Link>
              </li>
              <li>
                <Link to="/cadastro?perfil=gestor">Conta de estabelecimento</Link>
              </li>
            </ul>
          </nav>
        </div>
        <p className={`${styles.container} ${styles.direitos}`}>© {new Date().getFullYear()} Agiliza. Todos os direitos reservados.</p>
      </footer>
    </div>
  )
}
