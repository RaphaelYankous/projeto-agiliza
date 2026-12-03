import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import { Cartao } from '../../components/Cartao'
import { Icone } from '../../components/Icone'
import { Modal } from '../../components/Modal'
import { buscarEstabelecimentoPorId } from '../../services/estabelecimentoService'
import {
  ResgateError,
  listarMeusPontos,
  listarPremiosDoEstabelecimento,
  resgatarPremio,
  type ComprovanteResgate,
  type Premio,
} from '../../services/fidelidadeService'
import { formatarDataHoraCompleta } from '../../utils/formatacao'
import styles from './PremiosEstabelecimento.module.css'
import { Carregando } from '../../components/Carregando'

type DadosEstabelecimento = {
  nome: string
  saldo: number
  pausado: boolean
  premios: Premio[]
}

type EstadoCarga =
  | { status: 'carregando' }
  | { status: 'naoEncontrado' }
  | { status: 'erro' }
  | ({ status: 'pronto' } & DadosEstabelecimento)

const nomePremio = (servico: string, desconto: number) => `${servico} · ${desconto}% de desconto`

async function carregarDados(estabelecimentoId: string): Promise<DadosEstabelecimento | null> {
  const [meusPontos, premios] = await Promise.all([
    listarMeusPontos(),
    listarPremiosDoEstabelecimento(estabelecimentoId),
  ])

  const vinculo = meusPontos.find((item) => item.id === estabelecimentoId)
  const detalhe = vinculo
    ? null
    : await buscarEstabelecimentoPorId(estabelecimentoId).catch(() => null)

  if (!vinculo && !detalhe && premios === null) return null

  const pausado = premios === null || vinculo?.fidelidade === false || detalhe?.fidelidade === false
  return {
    nome: vinculo?.nome ?? detalhe?.nome ?? 'Estabelecimento',
    saldo: vinculo?.pontos ?? 0,
    pausado,
    premios: pausado ? [] : (premios ?? []),
  }
}

export function PremiosEstabelecimento() {
  const { estabelecimentoId } = useParams<{ estabelecimentoId: string }>()
  const [estado, setEstado] = useState<EstadoCarga>({ status: 'carregando' })
  const [premioSelecionado, setPremioSelecionado] = useState<Premio | null>(null)
  const [resgatando, setResgatando] = useState(false)
  const [erroModal, setErroModal] = useState<string>()
  const [erroPagina, setErroPagina] = useState<string>()
  const [comprovante, setComprovante] = useState<ComprovanteResgate | null>(null)

  const carregar = useCallback(
    (silencioso = false) => {
      if (!estabelecimentoId) return () => {}

      let ativo = true

      carregarDados(estabelecimentoId)
        .then((dados) => {
          if (!ativo) return
          if (!dados) {
            setEstado({ status: 'naoEncontrado' })
          } else {
            setEstado({ status: 'pronto', ...dados })
          }
        })
        .catch(() => {
          if (ativo && !silencioso) setEstado({ status: 'erro' })
        })

      return () => {
        ativo = false
      }
    },
    [estabelecimentoId],
  )

  useEffect(() => carregar(), [carregar])

  const tentarNovamente = () => {
    setEstado({ status: 'carregando' })
    carregar()
  }

  const abrirConfirmacao = (premio: Premio) => {
    setErroPagina(undefined)
    setErroModal(undefined)
    setPremioSelecionado(premio)
  }

  const fecharModal = () => {
    if (resgatando) return
    setPremioSelecionado(null)
    setErroModal(undefined)
  }

  const confirmarResgate = async () => {
    if (!premioSelecionado || resgatando) return
    setResgatando(true)
    setErroModal(undefined)

    try {
      const resultado = await resgatarPremio(premioSelecionado.id)
      setComprovante(resultado)
      setPremioSelecionado(null)
      setErroPagina(undefined)
      setEstado((atual) =>
        atual.status === 'pronto' ? { ...atual, saldo: resultado.saldoRestante } : atual,
      )
    } catch (erro) {
      if (erro instanceof ResgateError && erro.recarregar) {
        setPremioSelecionado(null)
        setErroPagina(erro.message)
        carregar(true)
      } else {
        setErroModal(
          erro instanceof ResgateError
            ? erro.message
            : 'Não foi possível resgatar o prêmio. Tente novamente.',
        )
      }
    } finally {
      setResgatando(false)
    }
  }

  const voltarAosPremios = () => {
    setComprovante(null)
    setErroPagina(undefined)
  }

  const linkVoltar = (
    <Link to="/cliente/fidelidade" className={styles.voltar}>
      <Icone nome="seta-esquerda" tamanho={16} />
      Fidelidade
    </Link>
  )

  if (estado.status === 'carregando') {
    return (
      <section className={styles.pagina}>
        {linkVoltar}
        <Carregando texto="Carregando prêmios…" variante="cartoes" quantidade={3} />
      </section>
    )
  }

  if (estado.status === 'naoEncontrado') {
    return (
      <section className={styles.pagina}>
        {linkVoltar}
        <Alert variant="error">Estabelecimento não encontrado.</Alert>
      </section>
    )
  }

  if (estado.status === 'erro') {
    return (
      <section className={styles.pagina}>
        {linkVoltar}
        <Alert variant="error">
          Não foi possível carregar os prêmios. Verifique sua conexão e tente novamente.
        </Alert>
        <div className={styles.acoesErro}>
          <ActionButton variant="secondary" onClick={tentarNovamente}>
            Tentar novamente
          </ActionButton>
        </div>
      </section>
    )
  }

  const { nome, saldo, pausado, premios } = estado
  const subtitulo = comprovante
    ? 'Seu resgate foi concluído.'
    : pausado
      ? 'O programa de fidelidade deste estabelecimento está pausado.'
      : 'Escolha um prêmio para resgatar com seus pontos.'

  return (
    <section className={styles.pagina}>
      {comprovante && (
        <Alert variant="success">
          Prêmio resgatado com sucesso! Enviamos o comprovante para o seu e-mail.
        </Alert>
      )}

      {linkVoltar}

      <header className={styles.cabecalho}>
        <h1 className={styles.titulo}>{nome}</h1>
        <p className={styles.subtitulo}>{subtitulo}</p>
      </header>

      <div className={`${styles.bannerSaldo} ${pausado ? styles.bannerSaldoPausado : ''}`}>
        <div className={styles.textosSaldo}>
          <span className={styles.rotuloSaldo}>Seu saldo</span>
          <strong className={styles.valorSaldo}>{saldo} pts</strong>
          <span className={styles.legendaSaldo}>
            {pausado
              ? 'Saldo guardado enquanto o programa está pausado'
              : 'Pontos disponíveis para resgate'}
          </span>
        </div>
        <span className={styles.iconeBanner} aria-hidden="true">
          <Icone nome="presente" tamanho={52} />
        </span>
      </div>

      {erroPagina && <Alert variant="error">{erroPagina}</Alert>}

      {comprovante ? (
        <section className={styles.comprovante} aria-labelledby="titulo-comprovante">
          <div className={styles.cabecalhoComprovante}>
            <div>
              <h2 id="titulo-comprovante" className={styles.tituloComprovante}>
                Comprovante do resgate
              </h2>
              <p className={styles.instrucaoComprovante}>Apresente este comprovante no balcão</p>
            </div>
            <span className={styles.seloConcluido}>
              <Icone nome="confirmar" tamanho={14} />
              Resgate concluído
            </span>
          </div>

          <dl className={styles.gradeComprovante}>
            <div>
              <dt>Prêmio</dt>
              <dd>{nomePremio(comprovante.servico.nome, comprovante.desconto)}</dd>
            </div>
            <div>
              <dt>Estabelecimento</dt>
              <dd>{comprovante.estabelecimento.nome}</dd>
            </div>
            <div>
              <dt>Pontos utilizados</dt>
              <dd>{comprovante.pontosGastos} pts</dd>
            </div>
            <div>
              <dt>Data e hora</dt>
              <dd>{formatarDataHoraCompleta(comprovante.dataHora)}</dd>
            </div>
            <div>
              <dt>Saldo restante</dt>
              <dd>{comprovante.saldoRestante} pts</dd>
            </div>
          </dl>

          <div className={styles.rodapeComprovante}>
            <ActionButton variant="secondary" onClick={voltarAosPremios}>
              Voltar aos prêmios
            </ActionButton>
          </div>
        </section>
      ) : pausado ? (
        <Alert variant="warning">
          <strong>Programa pausado.</strong> O programa de fidelidade deste estabelecimento está
          pausado no momento. Seu saldo de {saldo} pts fica guardado e volta a ficar disponível
          quando o programa for reativado.
        </Alert>
      ) : (
        <>
          <h2 className={styles.tituloSecao}>Prêmios disponíveis</h2>

          {premios.length === 0 ? (
            <div className={styles.vazio}>
              <span className={styles.iconePremio} aria-hidden="true">
                <Icone nome="presente" tamanho={26} />
              </span>
              <h3>Nenhum prêmio disponível</h3>
              <p>Este estabelecimento ainda não cadastrou prêmios para resgate.</p>
            </div>
          ) : (
            <>
              <ul className={styles.listaPremios}>
                {premios.map((premio) => {
                  const faltam = Math.max(premio.pontosNecessarios - saldo, 0)
                  const podeResgatar = faltam === 0

                  return (
                    <li key={premio.id}>
                      <Cartao
                        midia={
                          <span className={styles.iconePremio} aria-hidden="true">
                            <Icone nome="presente" tamanho={26} />
                          </span>
                        }
                        titulo={premio.servico.nome}
                        rodape={
                          podeResgatar ? (
                            <ActionButton
                              fullWidth
                              aria-label={`Resgatar ${nomePremio(premio.servico.nome, premio.desconto)}`}
                              onClick={() => abrirConfirmacao(premio)}
                            >
                              Resgatar
                            </ActionButton>
                          ) : (
                            <ActionButton
                              variant="secondary"
                              fullWidth
                              disabled
                              className={styles.botaoFaltam}
                            >
                              Faltam {faltam} pts
                            </ActionButton>
                          )
                        }
                      >
                        <p className={styles.desconto}>{premio.desconto}% de desconto</p>
                        <p className={styles.pontosPremio}>{premio.pontosNecessarios} pts</p>
                      </Cartao>
                    </li>
                  )
                })}
              </ul>
              <p className={styles.rodape}>
                Cada prêmio é vinculado a um serviço do estabelecimento. O resgate desconta os
                pontos na hora.
              </p>
            </>
          )}
        </>
      )}

      {premioSelecionado && (
        <Modal
          titulo="Confirmar resgate"
          aoFechar={fecharModal}
          fechamentoBloqueado={resgatando}
        >
          <div className={styles.resumoPremio}>
            <span className={styles.iconePequeno} aria-hidden="true">
              <Icone nome="presente" tamanho={20} />
            </span>
            <div>
              <strong>
                {nomePremio(premioSelecionado.servico.nome, premioSelecionado.desconto)}
              </strong>
              <p>{nome}</p>
            </div>
          </div>

          <dl className={styles.detalhesModal}>
            <div>
              <dt>Custo do prêmio</dt>
              <dd>{premioSelecionado.pontosNecessarios} pts</dd>
            </div>
            <div>
              <dt>Saldo atual</dt>
              <dd>{saldo} pts</dd>
            </div>
            <div>
              <dt>Saldo após o resgate</dt>
              <dd>{saldo - premioSelecionado.pontosNecessarios} pts</dd>
            </div>
          </dl>

          <div className={styles.avisoEmail}>
            <Icone nome="email" tamanho={18} />
            <span>
              Ao confirmar, enviaremos o comprovante e os dados do prêmio para o seu e-mail.
            </span>
          </div>

          {erroModal && <Alert variant="error">{erroModal}</Alert>}

          <div className={styles.acoesModal}>
            <ActionButton variant="secondary" disabled={resgatando} onClick={fecharModal}>
              Cancelar
            </ActionButton>
            <ActionButton
              variant="primary"
              loading={resgatando}
              loadingText="Resgatando…"
              onClick={() => void confirmarResgate()}
            >
              Confirmar resgate
            </ActionButton>
          </div>
        </Modal>
      )}
    </section>
  )
}
