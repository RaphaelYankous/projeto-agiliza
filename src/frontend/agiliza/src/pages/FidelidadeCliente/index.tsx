import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import { FotoEstabelecimento } from '../../components/FotoEstabelecimento'
import { Icone } from '../../components/Icone'
import {
  STATUS_AGENDAMENTO,
  listarMeusAgendamentos,
  type AgendamentoDoCliente,
} from '../../services/agendamentosService'
import { listarMeusPontos, type PontosNoEstabelecimento } from '../../services/fidelidadeService'
import { formatarData } from '../../utils/formatacao'
import styles from './FidelidadeCliente.module.css'
import { Carregando } from '../../components/Carregando'

type UltimoAtendimento = {
  servico: string
  data: string
}

type EstadoCarga =
  | { status: 'carregando' }
  | { status: 'erro' }
  | {
      status: 'pronto'
      estabelecimentos: PontosNoEstabelecimento[]
      ultimosAtendimentos: Record<string, UltimoAtendimento>
    }

function mapearUltimosAtendimentos(
  agendamentos: AgendamentoDoCliente[],
): Record<string, UltimoAtendimento> {
  const maisRecente = new Map<string, { timestamp: number; info: UltimoAtendimento }>()

  for (const agendamento of agendamentos) {
    if (agendamento.status !== STATUS_AGENDAMENTO.CONCLUIDO) continue
    const timestamp = new Date(agendamento.dataHoraInicio).getTime()
    if (Number.isNaN(timestamp)) continue
    const estabelecimentoId = agendamento.estabelecimento.id
    const anterior = maisRecente.get(estabelecimentoId)
    if (!anterior || timestamp > anterior.timestamp) {
      maisRecente.set(estabelecimentoId, {
        timestamp,
        info: {
          servico: agendamento.servico.nome,
          data: formatarData(agendamento.dataHoraInicio),
        },
      })
    }
  }

  const resultado: Record<string, UltimoAtendimento> = {}
  for (const [estabelecimentoId, { info }] of maisRecente.entries()) {
    resultado[estabelecimentoId] = info
  }
  return resultado
}

export function FidelidadeCliente() {
  const [estado, setEstado] = useState<EstadoCarga>({ status: 'carregando' })

  const carregar = useCallback(() => {
    let ativo = true

    Promise.all([listarMeusPontos(), listarMeusAgendamentos().catch(() => [] as AgendamentoDoCliente[])])
      .then(([estabelecimentos, agendamentos]) => {
        if (!ativo) return
        setEstado({
          status: 'pronto',
          estabelecimentos,
          ultimosAtendimentos: mapearUltimosAtendimentos(agendamentos),
        })
      })
      .catch(() => {
        if (ativo) setEstado({ status: 'erro' })
      })

    return () => {
      ativo = false
    }
  }, [])

  useEffect(() => carregar(), [carregar])

  const tentarNovamente = () => {
    setEstado({ status: 'carregando' })
    carregar()
  }

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <h1 className={styles.titulo}>Fidelidade</h1>
        <p className={styles.subtitulo}>Estabelecimentos onde você já foi.</p>
      </header>

      {estado.status === 'carregando' && <Carregando texto="Carregando pontos…" variante="cartoes" quantidade={3} />}

      {estado.status === 'erro' && (
        <div className={styles.erro}>
          <Alert variant="error">
            Não foi possível carregar seus pontos. Verifique sua conexão e tente novamente.
          </Alert>
          <ActionButton variant="secondary" onClick={tentarNovamente}>
            Tentar novamente
          </ActionButton>
        </div>
      )}

      {estado.status === 'pronto' && estado.estabelecimentos.length === 0 && (
        <div className={styles.vazio}>
          <span className={styles.iconeVazio} aria-hidden="true">
            <Icone nome="presente" tamanho={28} />
          </span>
          <h2>Nenhum estabelecimento ainda</h2>
          <p>
            Seus programas de fidelidade aparecem aqui depois do primeiro atendimento em um
            estabelecimento com fidelidade ativa.
          </p>
          <Link to="/buscar" className={styles.botaoBuscar}>
            Buscar estabelecimentos
          </Link>
        </div>
      )}

      {estado.status === 'pronto' && estado.estabelecimentos.length > 0 && (
        <>
          <ul className={styles.lista}>
            {estado.estabelecimentos.map((estabelecimento) => {
              const ultimo = estado.ultimosAtendimentos[estabelecimento.id]
              const conteudo = (
                <>
                  <FotoEstabelecimento
                    id={estabelecimento.id}
                    nome={estabelecimento.nome}
                    src={estabelecimento.foto}
                    alt=""
                    carregamento="lazy"
                    className={styles.foto}
                    tamanhoIcone={26}
                  />
                  <div className={styles.info}>
                    <h2 className={styles.nome}>{estabelecimento.nome}</h2>
                    {!estabelecimento.fidelidade && (
                      <span className={styles.seloPausado}>Programa pausado</span>
                    )}
                    {ultimo && (
                      <p className={styles.ultimoAtendimento}>
                        {ultimo.servico} · último atendimento em {ultimo.data}
                      </p>
                    )}
                  </div>
                  <div className={styles.saldoColuna}>
                    <span className={styles.pontos}>{estabelecimento.pontos} pts</span>
                    {estabelecimento.fidelidade ? (
                      <span className={styles.verPremios}>Ver prêmios ›</span>
                    ) : (
                      <span className={styles.indisponivel}>Resgate indisponível</span>
                    )}
                  </div>
                </>
              )

              return (
                <li key={estabelecimento.id}>
                  {estabelecimento.fidelidade ? (
                    <Link
                      to={`/cliente/fidelidade/${estabelecimento.id}`}
                      className={`${styles.cartao} ${styles.cartaoLink}`}
                    >
                      {conteudo}
                    </Link>
                  ) : (
                    <article
                      className={`${styles.cartao} ${styles.cartaoPausado}`}
                      aria-disabled="true"
                    >
                      {conteudo}
                    </article>
                  )}
                </li>
              )
            })}
          </ul>
          <p className={styles.rodape}>
            O saldo é separado por estabelecimento. No programa pausado, o saldo continua visível e
            o resgate fica indisponível.
          </p>
        </>
      )}
    </section>
  )
}
