import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import { Avaliacoes } from '../../components/Avaliacoes'
import { BotaoFavorito } from '../../components/BotaoFavorito'
import { FotoEstabelecimento } from '../../components/FotoEstabelecimento'
import { GaleriaAmpliada } from '../../components/GaleriaAmpliada'
import { GaleriaFotos } from '../../components/GaleriaFotos'
import { Icone } from '../../components/Icone'
import {
  buscarEstabelecimentoPorId,
  listarServicosPublicos,
  type EstabelecimentoDetalhe,
  type ServicoPublico,
} from '../../services/estabelecimentoService'
import { listarProfissionaisPublicos, type ProfissionalPublico } from '../../services/profissionaisService'
import { listarFotosGaleria, type FotoGaleria } from '../../services/galeriaService'
import { OpcaoProfissional } from './OpcaoProfissional'
import styles from './Estabelecimento.module.css'
import { formatarPreco } from '../../utils/formatacao'
import { mascararTelefone } from '../../utils/mascaras'
import { Carregando } from '../../components/Carregando'
import { EstadoVazio } from '../../components/EstadoVazio'

type Estado =
  | { status: 'carregando' }
  | { status: 'erro'; mensagem: string }
  | { status: 'pronto'; estabelecimento: EstabelecimentoDetalhe }

function formatarHorario(horario: string): string {
  return horario.slice(0, 5)
}

function urlSegura(valor: string): string | null {
  return /^https?:\/\//i.test(valor) ? valor : null
}

export function Estabelecimento() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' })
  const [servicos, setServicos] = useState<ServicoPublico[]>([])
  const [profissionais, setProfissionais] = useState<ProfissionalPublico[]>([])
  const [servicoSelecionado, setServicoSelecionado] = useState('')
  const [profissionalSelecionado, setProfissionalSelecionado] = useState('')
  const [galeria, setGaleria] = useState<{ id: string; fotos: FotoGaleria[] }>()
  const [ampliada, setAmpliada] = useState<number | null>(null)

  useEffect(() => {
    if (!id) return
    let ativo = true
    listarFotosGaleria(id)
      .then((fotos) => {
        if (ativo) setGaleria({ id, fotos })
      })
      .catch(() => {
        if (ativo) setGaleria({ id, fotos: [] })
      })
    return () => {
      ativo = false
    }
  }, [id])

  useEffect(() => {
    if (!id) return
    let ativo = true

    buscarEstabelecimentoPorId(id)
      .then((estabelecimento) => {
        if (ativo) {
          setEstado({ status: 'pronto', estabelecimento })
          Promise.all([listarServicosPublicos(estabelecimento.id), listarProfissionaisPublicos(estabelecimento.id)])
            .then(([listaServicos, listaProfissionais]) => {
              if (ativo) {
                setServicos(listaServicos)
                setProfissionais(listaProfissionais)
              }
            })
            .catch(() => { if (ativo) { setServicos([]); setProfissionais([]) } })
        }
      })
      .catch((erro: unknown) => {
        if (!ativo) return
        setEstado({
          status: 'erro',
          mensagem:
            erro instanceof Error
              ? erro.message
              : 'Não foi possível carregar os detalhes do estabelecimento.',
        })
      })

    return () => {
      ativo = false
    }
  }, [id])

  if (estado.status === 'carregando') {
    return <Carregando texto="Carregando estabelecimento…" variante="detalhe" />
  }

  if (estado.status === 'erro') {
    return (
      <section className={styles.pagina}>
        <Alert variant="error">{estado.mensagem}</Alert>
        <Link to="/buscar" className={styles.voltar}>
          Voltar para a busca
        </Link>
      </section>
    )
  }

  const { estabelecimento } = estado
  const servico = servicos.find((item) => item.id === servicoSelecionado)
  const prestaOServico = (item: ProfissionalPublico, servicoId: string) =>
    item.temHorarios && item.servicos.some((s) => s.id === servicoId)
  const profissionaisDoServico = servico ? profissionais.filter((item) => prestaOServico(item, servico.id)) : []
  const profissional = profissionaisDoServico.find((item) => item.id === profissionalSelecionado)

  function escolherServico(servicoId: string) {
    setServicoSelecionado(servicoId)
    const atual = profissionais.find((item) => item.id === profissionalSelecionado)
    if (!atual || !prestaOServico(atual, servicoId)) setProfissionalSelecionado('')
  }
  const fotosGaleria = galeria?.id === estabelecimento.id ? galeria.fotos : []

  const precoServico = servico ? formatarPreco(servico.preco) : null
  const podeAgendar = Boolean(profissional && servico)

  return (
    <section className={styles.pagina}>
      <Link to="/buscar" className={styles.voltar}>
        <Icone nome="voltar" tamanho={16} />
        Voltar para a busca
      </Link>

      <header className={styles.cabecalho}>
        <div className={styles.tituloLinha}>
          <h1 className={styles.titulo}>{estabelecimento.nome}</h1>
          <span className={styles.favorito}>
            <BotaoFavorito estabelecimentoId={estabelecimento.id} nome={estabelecimento.nome} />
          </span>
        </div>
        <p className={styles.meta}>
          <span>
            <Icone nome="local" tamanho={14} />
            {estabelecimento.endereco}
          </span>
          {estabelecimento.fidelidade && <span className={styles.selo}>Programa de fidelidade</span>}
        </p>
        {estabelecimento.descricao && (
          <p className={styles.descricao}>{estabelecimento.descricao}</p>
        )}
      </header>

      {estabelecimento.fotoAtualizadaEm && (
        <FotoEstabelecimento
          className={styles.capa}
          id={estabelecimento.id}
          nome={estabelecimento.nome}
          fotoAtualizadaEm={estabelecimento.fotoAtualizadaEm}
          tamanhoIcone={40}
        />
      )}

      <div className={styles.grade}>
        <div className={styles.principal}>
          <section className={styles.bloco} aria-labelledby="titulo-servicos">
            <h2 id="titulo-servicos">Serviços</h2>
            {servicos.length === 0 ? (
              <p className={styles.semServicos}>Nenhum serviço disponível no momento.</p>
            ) : (
              <ul className={styles.servicos}>
                {servicos.map((item) => {
                  const ativo = item.id === servicoSelecionado
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-pressed={ativo}
                        className={[styles.servico, ativo ? styles.servicoAtivo : ''].join(' ')}
                        onClick={() => escolherServico(item.id)}
                      >
                        <span className={styles.servicoNome}>
                          <strong>{item.nome}</strong>
                          <small>{item.duracao} min</small>
                        </span>
                        <span className={styles.servicoPreco}>{item.preco ? formatarPreco(item.preco) : '—'}</span>
                        <span className={styles.servicoMarca} aria-hidden="true">
                          {ativo && <Icone nome="confirmar" tamanho={14} />}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}

            {servico && <>
              <h2 className={styles.subtituloBloco}>Escolha o profissional</h2>
              {profissionaisDoServico.length > 0 ? (
                <ul className={styles.profissionais}>
                  {profissionaisDoServico.map((item) => (
                    <li key={item.id}>
                      <OpcaoProfissional
                        profissional={item}
                        selecionado={item.id === profissional?.id}
                        aoSelecionar={() => setProfissionalSelecionado(item.id)}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <EstadoVazio icone="equipe" titulo="Nenhum profissional disponível para este serviço." compacto>Escolha outro serviço ou volte mais tarde.</EstadoVazio>
              )}
            </>}
          </section>

          {fotosGaleria.length > 0 && (
            <section className={styles.bloco} aria-labelledby="titulo-galeria">
              <h2 id="titulo-galeria">Fotos</h2>
              <GaleriaFotos idEstabelecimento={estabelecimento.id} fotos={fotosGaleria} aoAbrir={setAmpliada} />
              <GaleriaAmpliada
                idEstabelecimento={estabelecimento.id}
                nome={estabelecimento.nome}
                fotos={fotosGaleria}
                indice={ampliada}
                aoFechar={() => setAmpliada(null)}
              />
            </section>
          )}

          <section className={styles.bloco} aria-labelledby="titulo-avaliacoes">
            <h2 id="titulo-avaliacoes">Avaliações</h2>
            <Avaliacoes estabelecimentoId={estabelecimento.id} />
          </section>
        </div>

        <aside className={styles.lateral}>
          <section className={styles.reserva} aria-label="Agendamento">
            <h2>Agendar</h2>
            <dl className={styles.resumoReserva}>
              <div>
                <dt>Serviço</dt>
                <dd>{servico ? servico.nome : 'Escolha um serviço'}</dd>
              </div>
              <div>
                <dt>Profissional</dt>
                <dd>{profissional ? `${profissional.nome} ${profissional.sobrenome}` : servico ? 'Escolha um profissional' : '—'}</dd>
              </div>
              {servico && (
                <div>
                  <dt>Duração e valor</dt>
                  <dd>{servico.duracao} min · {precoServico}</dd>
                </div>
              )}
            </dl>
            <ActionButton
              fullWidth
              disabled={!podeAgendar}
              onClick={() => profissional && servico && navigate(`/cliente/horarios?estabelecimentoId=${estabelecimento.id}&profissionalId=${profissional.id}&servicoId=${servico.id}`, { state: { origem: `/estabelecimentos/${estabelecimento.id}` } })}
            >
              Agendar horário
            </ActionButton>
          </section>

          <section className={styles.informacoes} aria-label="Informações">
            <div className={styles.campo}>
              <span className={styles.rotulo}>Horário</span>
              <span className={styles.valor}>
                {formatarHorario(estabelecimento.horarioAbertura)} às{' '}
                {formatarHorario(estabelecimento.horarioFechamento)}
              </span>
            </div>
            <div className={styles.campo}>
              <span className={styles.rotulo}>Telefone</span>
              <span className={styles.valor}>{mascararTelefone(estabelecimento.telefone)}</span>
            </div>
            <div className={styles.campo}>
              <span className={styles.rotulo}>E-mail</span>
              <span className={styles.valor}>{estabelecimento.email}</span>
            </div>
            {estabelecimento.redeSocial && estabelecimento.redeSocial.length > 0 && (
              <div className={styles.campo}>
                <span className={styles.rotulo}>Redes sociais</span>
                <span className={styles.valorLista}>
                  {estabelecimento.redeSocial.map((rede) => {
                    const url = urlSegura(rede)
                    return url ? (
                      <a key={rede} href={url} target="_blank" rel="noreferrer" className={styles.linkRede}>
                        {rede}
                      </a>
                    ) : (
                      <span key={rede}>{rede}</span>
                    )
                  })}
                </span>
              </div>
            )}
          </section>
        </aside>
      </div>
    </section>
  )
}
