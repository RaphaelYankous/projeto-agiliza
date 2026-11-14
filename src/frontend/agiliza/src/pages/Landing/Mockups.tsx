import logoEscuro from '../../assets/logo-agiliza-escuro.png'
import { Icone } from '../../components/Icone'
import styles from './Mockups.module.css'

// Telas recriadas em HTML/CSS para mostrar o app na landing.
// São decorativas: os dados são de exemplo e ficam fora da árvore acessível.

const HORARIOS = [
  { hora: '09:00', estado: 'ocupado' },
  { hora: '09:30', estado: 'livre' },
  { hora: '10:00', estado: 'ocupado' },
  { hora: '10:30', estado: 'selecionado' },
  { hora: '11:00', estado: 'livre' },
  { hora: '11:30', estado: 'livre' },
  { hora: '14:00', estado: 'livre' },
  { hora: '14:30', estado: 'ocupado' },
  { hora: '15:00', estado: 'livre' },
] as const

export function MockupCliente() {
  return (
    <div className={styles.cena} role="img" aria-label="Prévia do app para clientes">
      <div className={styles.celular} aria-hidden="true">
        <div className={styles.entalhe} />
        <div className={styles.telaCelular}>
          <div className={styles.capa}>
            <img src={logoEscuro} alt="" className={styles.logoCapa} />
          </div>
          <div className={styles.estabelecimento}>
            <strong>Espaço Central</strong>
            <span>
              <Icone nome="estrela" tamanho={12} preenchido /> 4,8 · 1,2 km
            </span>
          </div>

          <p className={styles.rotuloMock}>Serviço</p>
          <div className={styles.chips}>
            <span className={styles.chipAtivo}>Corte</span>
            <span>Escova</span>
            <span>Manicure</span>
          </div>

          <p className={styles.rotuloMock}>Profissional</p>
          <div className={styles.profissionais}>
            <span className={styles.avatarAtivo}>LM</span>
            <span>RA</span>
            <span>JP</span>
          </div>

          <p className={styles.rotuloMock}>Hoje</p>
          <div className={styles.horarios}>
            {HORARIOS.map(({ hora, estado }) => (
              <span key={hora} className={styles[estado]}>
                {hora}
              </span>
            ))}
          </div>

          <span className={styles.botaoMock}>Confirmar 10:30</span>
        </div>
      </div>

      <div className={`${styles.flutuante} ${styles.flutuanteBaixo}`} aria-hidden="true">
        <span className={styles.iconeSucesso}>
          <Icone nome="confirmar" tamanho={16} />
        </span>
        <div>
          <strong>Agendamento confirmado</strong>
          <span>Enviamos os detalhes por e-mail</span>
        </div>
      </div>
    </div>
  )
}

const EQUIPE = [
  {
    nome: 'Lucas',
    blocos: [
      { tipo: 'agendado', texto: 'Corte' },
      { tipo: 'agendado', texto: 'Barba' },
      { tipo: 'livre', texto: '' },
      { tipo: 'agendado', texto: 'Corte' },
    ],
  },
  {
    nome: 'Rafael',
    blocos: [
      { tipo: 'livre', texto: '' },
      { tipo: 'agendado', texto: 'Coloração' },
      { tipo: 'agendado', texto: 'Corte' },
      { tipo: 'livre', texto: '' },
    ],
  },
  {
    nome: 'Ana',
    blocos: [
      { tipo: 'bloqueado', texto: 'Folga' },
      { tipo: 'bloqueado', texto: '' },
      { tipo: 'agendado', texto: 'Escova' },
      { tipo: 'agendado', texto: 'Manicure' },
    ],
  },
] as const

export function MockupGestor() {
  return (
    <div className={styles.cena} role="img" aria-label="Prévia do painel do gestor">
      <div className={styles.janela} aria-hidden="true">
        <div className={styles.barraJanela}>
          <span />
          <span />
          <span />
          <p>Painel do gestor</p>
        </div>
        <div className={styles.corpoJanela}>
          <nav className={styles.lateral}>
            <span className={styles.lateralAtivo}>
              <Icone nome="painel" tamanho={16} />
            </span>
            <span>
              <Icone nome="agenda" tamanho={16} />
            </span>
            <span>
              <Icone nome="equipe" tamanho={16} />
            </span>
            <span>
              <Icone nome="tesoura" tamanho={16} />
            </span>
          </nav>

          <div className={styles.conteudoPainel}>
            <div className={styles.topoPainel}>
              <strong>Espaço Central</strong>
              <span className={styles.selo}>
                <Icone nome="presente" tamanho={12} /> Fidelidade ativa
              </span>
            </div>

            <div className={styles.indicadores}>
              <div>
                <span>Agendamentos hoje</span>
                <strong>12</strong>
              </div>
              <div>
                <span>Concluídos no mês</span>
                <strong>148</strong>
              </div>
              <div>
                <span>Faturamento estimado</span>
                <strong>R$ 6.420</strong>
              </div>
            </div>

            <p className={styles.rotuloMock}>Agenda da equipe · hoje</p>
            <div className={styles.agendaEquipe}>
              {EQUIPE.map((profissional) => (
                <div key={profissional.nome} className={styles.colunaEquipe}>
                  <span className={styles.nomeEquipe}>{profissional.nome}</span>
                  {profissional.blocos.map((bloco, indice) => (
                    <span key={indice} className={styles[bloco.tipo]}>
                      {bloco.texto}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={`${styles.flutuante} ${styles.flutuanteTopo}`} aria-hidden="true">
        <span className={styles.iconeAviso}>
          <Icone nome="sino" tamanho={16} />
        </span>
        <div>
          <strong>Novo agendamento</strong>
          <span>Corte com Rafael às 15:00</span>
        </div>
      </div>
    </div>
  )
}

// Visual pequeno do cartão principal da grade de recursos.
export function MiniVisual({ perfil }: { perfil: 'cliente' | 'gestor' }) {
  if (perfil === 'gestor') {
    const barras = [42, 58, 50, 74, 66, 92, 80]
    return (
      <div className={styles.miniGrafico} aria-hidden="true">
        {barras.map((altura, indice) => (
          <span key={indice} style={{ height: `${altura}%` }} />
        ))}
      </div>
    )
  }

  return (
    <div className={styles.miniHorarios} aria-hidden="true">
      {HORARIOS.slice(0, 8).map(({ hora, estado }) => (
        <span key={hora} className={styles[estado]}>
          {hora}
        </span>
      ))}
    </div>
  )
}
