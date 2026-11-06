import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Icone } from '../../components/Icone'
import {
  carregarPainelGestor,
  type ResumoEstabelecimento,
} from '../../services/gestorService'
import { mascararCnpj, mascararTelefone } from '../../utils/mascaras'
import styles from './Painel.module.css'

type StatusFuncionamento = 'aberto' | 'fechado' | 'indefinido'

type ItemGestao = {
  rotulo: string
  descricao: string
  caminho?: string
}

const ITENS_GESTAO: ItemGestao[] = [
  {
    rotulo: 'Dados do estabelecimento',
    descricao: 'Endereço, horários e dados gerais',
  },
  {
    rotulo: 'Profissionais',
    descricao: 'Equipe, agenda e permissões',
    caminho: '/gestor/profissionais',
  },
  {
    rotulo: 'Serviços e combos',
    descricao: 'Catálogo, duração e preços',
  },
  {
    rotulo: 'Métricas completas',
    descricao: 'Desempenho, faturamento e avaliações',
  },
]

function minutosDoHorario(horario: string): number | null {
  const [hora, minuto] = horario.split(':').map(Number)

  if (!Number.isInteger(hora) || !Number.isInteger(minuto)) return null

  return hora * 60 + minuto
}

function statusFuncionamento(abertura: string, fechamento: string): StatusFuncionamento {
  const inicio = minutosDoHorario(abertura)
  const fim = minutosDoHorario(fechamento)

  if (inicio === null || fim === null) return 'indefinido'

  const agora = new Date()
  const minutoAtual = agora.getHours() * 60 + agora.getMinutes()
  const aberto = inicio <= fim
    ? minutoAtual >= inicio && minutoAtual < fim
    : minutoAtual >= inicio || minutoAtual < fim

  return aberto ? 'aberto' : 'fechado'
}

function formatarHora(horario: string) {
  return horario.slice(0, 5)
}

function rotuloStatus(status: StatusFuncionamento) {
  if (status === 'aberto') return 'Aberto agora'
  if (status === 'fechado') return 'Fechado agora'
  return 'Horário não informado'
}

export function PainelGestor() {
  const navigate = useNavigate()
  const [resumos, setResumos] = useState<ResumoEstabelecimento[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let cancelado = false

    async function carregar() {
      try {
        const dados = await carregarPainelGestor()
        if (!cancelado) setResumos(dados)
      } catch {
        if (!cancelado) setErro(true)
      } finally {
        if (!cancelado) setCarregando(false)
      }
    }

    void carregar()

    return () => {
      cancelado = true
    }
  }, [tentativa])

  function tentarNovamente() {
    setErro(false)
    setCarregando(true)
    setTentativa((atual) => atual + 1)
  }

  const titulo =
    resumos.length === 1 ? `Painel · ${resumos[0].estabelecimento.nome}` : 'Painel do Gestor'

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <div>
          <h1 className={styles.titulo}>{titulo}</h1>
          <p className={styles.subtitulo}>
            Acompanhe os dados do seu estabelecimento e acesse a gestão.
          </p>
        </div>
      </header>

      {carregando && (
        <p role="status" className={styles.aviso}>
          Carregando dados do estabelecimento...
        </p>
      )}

      {erro && (
        <div role="alert" className={styles.erro}>
          <div>
            <strong>Não foi possível carregar o painel.</strong>
            <p>Verifique sua conexão e tente novamente.</p>
          </div>
          <ActionButton variant="secondary" onClick={tentarNovamente}>
            Tentar novamente
          </ActionButton>
        </div>
      )}

      {!carregando && !erro && resumos.length === 0 && (
        <div className={styles.vazio}>
          <span className={styles.vazioIcone} aria-hidden="true">
            <Icone nome="painel" tamanho={32} />
          </span>
          <h2>Nenhum estabelecimento vinculado</h2>
          <p>
            Você ainda não cadastrou um estabelecimento. Cadastre o seu para começar a receber
            agendamentos.
          </p>
          <ActionButton onClick={() => navigate('/gestor/criar-estabelecimento')}>
            <Icone nome="painel" tamanho={18} />
            Cadastrar estabelecimento
          </ActionButton>
        </div>
      )}

      {!carregando &&
        !erro &&
        resumos.map(({ estabelecimento, servicos, profissionais }) => {
          const status = statusFuncionamento(
            estabelecimento.horarioAbertura,
            estabelecimento.horarioFechamento,
          )

          return (
            <article key={estabelecimento.id} className={styles.cartao}>
              <div className={styles.cartaoTopo}>
                <div>
                  <h2 className={styles.nome}>{estabelecimento.nome}</h2>
                  <p className={styles.razao}>{estabelecimento.razaoSocial}</p>
                </div>
                <span
                  className={[
                    styles.selo,
                    status === 'aberto'
                      ? styles.aberto
                      : status === 'fechado'
                        ? styles.fechado
                        : styles.indefinido,
                  ].join(' ')}
                >
                  {rotuloStatus(status)}
                </span>
              </div>

              {estabelecimento.descricao && (
                <p className={styles.descricao}>{estabelecimento.descricao}</p>
              )}

              <dl className={styles.informacoes}>
                <div className={styles.info}>
                  <dt>Endereço</dt>
                  <dd>{estabelecimento.endereco}</dd>
                </div>
                <div className={styles.info}>
                  <dt>Telefone</dt>
                  <dd>{mascararTelefone(estabelecimento.telefone)}</dd>
                </div>
                <div className={styles.info}>
                  <dt>E-mail</dt>
                  <dd>{estabelecimento.email}</dd>
                </div>
                <div className={styles.info}>
                  <dt>Horário</dt>
                  <dd>
                    {formatarHora(estabelecimento.horarioAbertura)} às{' '}
                    {formatarHora(estabelecimento.horarioFechamento)}
                  </dd>
                </div>
                <div className={styles.info}>
                  <dt>CNPJ</dt>
                  <dd>{mascararCnpj(estabelecimento.cnpj)}</dd>
                </div>
                <div className={styles.info}>
                  <dt>Fidelidade</dt>
                  <dd>{estabelecimento.fidelidade ? 'Ativa' : 'Não utilizada'}</dd>
                </div>
              </dl>

              <div className={styles.estatisticas}>
                <div className={styles.estatistica}>
                  <span className={styles.numero}>{servicos ?? '—'}</span>
                  <span className={styles.rotulo}>Serviços cadastrados</span>
                </div>
                <div className={styles.estatistica}>
                  <span className={styles.numero}>{profissionais ?? '—'}</span>
                  <span className={styles.rotulo}>Profissionais na equipe</span>
                </div>
              </div>
              <div className={styles.acoes}>
                <ActionButton
                  variant="secondary"
                  onClick={() =>
                    navigate('/gestor/editar-estabelecimento', {
                      state: { estabelecimento },
                    })
                  }
                >
                  <Icone nome="painel" tamanho={18} />
                  Dados do estabelecimento
                </ActionButton>
              </div>
            </article>
          )
        })}

      {!carregando && !erro && (
        <section className={styles.gestao} aria-labelledby="titulo-gestao">
          <h2 id="titulo-gestao" className={styles.gestaoTitulo}>
            Gestão
          </h2>
          <ul className={styles.gestaoLista}>
            {ITENS_GESTAO.map((item) => {
              const ehDadosDoEstabelecimento = item.rotulo === 'Dados do estabelecimento'
              const temEstabelecimento = resumos.length > 0
              const caminho = ehDadosDoEstabelecimento
                ? temEstabelecimento
                  ? '/gestor/editar-estabelecimento'
                  : '/gestor/criar-estabelecimento'
                : item.caminho
              const estado =
                ehDadosDoEstabelecimento && temEstabelecimento
                  ? { estabelecimento: resumos[0].estabelecimento }
                  : undefined

              return (
                <li key={item.rotulo} className={styles.gestaoItem}>
                  <div className={styles.gestaoTexto}>
                    <span className={styles.gestaoRotulo}>{item.rotulo}</span>
                    <span className={styles.gestaoDescricao}>{item.descricao}</span>
                  </div>

                  {caminho ? (
                    <Link
                      to={caminho}
                      state={estado}
                      className={styles.gestaoLink}
                    >
                      <span className={styles.oculto}>Abrir {item.rotulo}</span>
                      <svg
                        className={styles.seta}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </Link>
                  ) : (
                    <span className={styles.emBreve}>Em breve</span>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </section>
  )
}
