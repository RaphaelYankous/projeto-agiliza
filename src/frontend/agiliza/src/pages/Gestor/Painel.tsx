import { useEffect, useState } from 'react'
import { ActionButton } from '../../components/ActionButton'
import { Icone } from '../../components/Icone'
import { useAuth } from '../../contexts/AuthContext'
import {
  carregarPainelGestor,
  type ResumoEstabelecimento,
} from '../../services/gestorService'
import styles from './Painel.module.css'

type StatusFuncionamento = 'aberto' | 'fechado' | 'indefinido'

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

function formatarTelefone(telefone: string) {
  const digitos = telefone.replace(/\D/g, '')

  if (digitos.length === 11) {
    return digitos.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3')
  }

  if (digitos.length === 10) {
    return digitos.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3')
  }

  return telefone
}

function formatarCnpj(cnpj: string) {
  const digitos = cnpj.replace(/\D/g, '')

  if (digitos.length !== 14) return cnpj

  return digitos.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
}

function rotuloStatus(status: StatusFuncionamento) {
  if (status === 'aberto') return 'Aberto agora'
  if (status === 'fechado') return 'Fechado agora'
  return 'Horário não informado'
}

export function PainelGestor() {
  const { usuario } = useAuth()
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

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <div>
          <p className={styles.sobrescrito}>Área do gestor</p>
          <h1 className={styles.titulo}>Painel do Gestor</h1>
          <p className={styles.subtitulo}>
            Acompanhe os dados do seu estabelecimento e acesse a gestão.
          </p>
        </div>

        <div className={styles.identificacao}>
          <span className={styles.avatar} aria-hidden="true">
            <Icone nome="pessoa" tamanho={22} />
          </span>
          <div className={styles.dadosUsuario}>
            <strong>{usuario?.email}</strong>
            <span>Gestor</span>
          </div>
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
            Seu usuário gestor ainda não possui um estabelecimento cadastrado. Fale com o
            administrador do sistema para concluir essa configuração.
          </p>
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
                  <dd>{formatarTelefone(estabelecimento.telefone)}</dd>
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
                  <dd>{formatarCnpj(estabelecimento.cnpj)}</dd>
                </div>
                <div className={styles.info}>
                  <dt>Fidelidade</dt>
                  <dd>{estabelecimento.fidelidade ? 'Ativa' : 'Não utilizada'}</dd>
                </div>
              </dl>

              <div className={styles.estatisticas}>
                <div className={styles.estatistica}>
                  <span className={styles.numero}>{servicos}</span>
                  <span className={styles.rotulo}>Serviços cadastrados</span>
                </div>
                <div className={styles.estatistica}>
                  <span className={styles.numero}>{profissionais}</span>
                  <span className={styles.rotulo}>Profissionais na equipe</span>
                </div>
              </div>

              <div className={styles.acoes}>
                <ActionButton variant="secondary" disabled>
                  <Icone nome="painel" tamanho={18} />
                  Dados do estabelecimento
                </ActionButton>
                <ActionButton variant="secondary" disabled>
                  <Icone nome="pessoa" tamanho={18} />
                  Profissionais
                </ActionButton>
                <ActionButton variant="secondary" disabled>
                  <Icone nome="tesoura" tamanho={18} />
                  Serviços
                </ActionButton>
                <span className={styles.emBreve}>Em breve</span>
              </div>
            </article>
          )
        })}
    </section>
  )
}
