import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Icone } from '../../components/Icone'
import {
  carregarPainelGestor,
  carregarResumoMensal,
  type ResumoEstabelecimento,
  type ResumoMensalEstabelecimento,
} from '../../services/gestorService'
import { PainelDesempenho } from './PainelDesempenho'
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

function rotuloStatus(status: StatusFuncionamento) {
  if (status === 'aberto') return 'Aberto agora'
  if (status === 'fechado') return 'Fechado agora'
  return 'Horário não informado'
}

function ResumoOperacao({
  resumo: { estabelecimento, servicos, profissionais },
  resumoMensal,
}: {
  resumo: ResumoEstabelecimento
  resumoMensal: ResumoMensalEstabelecimento | null
}) {
  const itens = [
    { rotulo: 'Agendamentos hoje', valor: resumoMensal?.agendamentosHoje, link: '/gestor/agenda', acao: 'Ver agenda' },
    { rotulo: 'Serviços ativos', valor: servicos, link: '/gestor/servicos', acao: 'Gerenciar' },
    { rotulo: 'Profissionais', valor: profissionais, link: '/gestor/profissionais', acao: 'Gerenciar' },
    {
      rotulo: 'Fidelidade',
      valor: estabelecimento.fidelidade ? 'Ativa' : 'Desligada',
      link: '/gestor/fidelidade',
      acao: 'Configurar',
    },
  ]
  return (
    <section className={styles.operacao} aria-label="Resumo da operação">
      {itens.map((item) => (
        <div key={item.rotulo} className={styles.operacaoItem}>
          <span className={styles.operacaoRotulo}>{item.rotulo}</span>
          <strong className={styles.operacaoValor}>{item.valor ?? '—'}</strong>
          <Link to={item.link} className={styles.operacaoLink}>
            {item.acao}
            <Icone nome="seta-direita" tamanho={14} />
          </Link>
        </div>
      ))}
    </section>
  )
}

export function PainelGestor() {
  const navigate = useNavigate()
  const [resumo, setResumo] = useState<ResumoEstabelecimento | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [resumoMensal, setResumoMensal] = useState<ResumoMensalEstabelecimento | null>(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let cancelado = false

    async function carregar() {
      try {
        const dados = await carregarPainelGestor()
        if (cancelado) return
        setResumo(dados)
        if (!dados) return
        const mensal = await carregarResumoMensal(dados.estabelecimento.id).catch(() => null)
        if (!cancelado) setResumoMensal(mensal)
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

  const status = resumo
    ? statusFuncionamento(resumo.estabelecimento.horarioAbertura, resumo.estabelecimento.horarioFechamento)
    : null

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <div>
          <h1 className={styles.titulo}>Visão geral</h1>
          {resumo && (
            <p className={styles.subtitulo}>
              <span>{resumo.estabelecimento.nome}</span>
              {status && (
                <span className={[styles.status, status === 'aberto' ? styles.aberto : ''].join(' ')}>
                  <i aria-hidden="true" />
                  {rotuloStatus(status)} · {formatarHora(resumo.estabelecimento.horarioAbertura)}–{formatarHora(resumo.estabelecimento.horarioFechamento)}
                </span>
              )}
            </p>
          )}
        </div>
        {resumo && (
          <div className={styles.acoesCabecalho}>
            <ActionButton variant="secondary" onClick={() => navigate('/gestor/galeria')}>
              Fotos do estabelecimento
            </ActionButton>
            <ActionButton variant="secondary" onClick={() => navigate('/gestor/editar-estabelecimento')}>
              <Icone nome="lapis" tamanho={16} />
              Dados do estabelecimento
            </ActionButton>
          </div>
        )}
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

      {!carregando && !erro && !resumo && (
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

      {!carregando && !erro && resumo && (
        <>
          <ResumoOperacao resumo={resumo} resumoMensal={resumoMensal} />
          <PainelDesempenho />
        </>
      )}
    </section>
  )
}
