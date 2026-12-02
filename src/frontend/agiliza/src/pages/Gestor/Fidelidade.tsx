import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import { AvisoSemEstabelecimento } from '../../components/AvisoSemEstabelecimento'
import { Cartao } from '../../components/Cartao'
import { Icone } from '../../components/Icone'
import { Modal } from '../../components/Modal'
import { ModalPremio } from '../../components/ModalPremio'
import { useEstabelecimentoDoGestor } from '../../hooks/useEstabelecimentoDoGestor'
import { useServicosDoEstabelecimento } from '../../hooks/useServicosDoEstabelecimento'
import { excluirPremio, listarPremios, type Premio } from '../../services/premiosService'
import styles from './Fidelidade.module.css'
import { Carregando } from '../../components/Carregando'

type EstadoPremios =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'pronto'; premios: Premio[] }

type ModalAberto =
  | { tipo: 'criar' }
  | { tipo: 'editar'; premio: Premio }
  | { tipo: 'excluir'; premio: Premio }

const nomePremio = (premio: Premio) => `${premio.servico.nome} · ${premio.desconto}% de desconto`

function contarPremios(quantidade: number) {
  if (quantidade === 0) return 'Nenhum prêmio'
  return quantidade === 1 ? '1 prêmio cadastrado' : `${quantidade} prêmios cadastrados`
}

function usePremios(ativo: boolean) {
  const [estado, setEstado] = useState<EstadoPremios>({ status: 'carregando' })

  const carregar = useCallback(() => {
    let vigente = true
    listarPremios()
      .then((premios) => {
        if (vigente) setEstado({ status: 'pronto', premios })
      })
      .catch(() => {
        if (vigente) setEstado({ status: 'erro' })
      })
    return () => {
      vigente = false
    }
  }, [])

  useEffect(() => {
    if (ativo) return carregar()
  }, [ativo, carregar])

  return { estado, recarregar: carregar }
}

type CartaoPremioProps = {
  premio: Premio
  pausado: boolean
  aoEditar: (premio: Premio) => void
  aoExcluir: (premio: Premio) => void
}

function CartaoPremio({ premio, pausado, aoEditar, aoExcluir }: CartaoPremioProps) {
  return (
    <Cartao
      midia={
        <span className={styles.icone} aria-hidden="true">
          <Icone nome="presente" tamanho={28} />
        </span>
      }
      titulo={premio.servico.nome}
      rodape={
        <>
          <ActionButton
            variant="outline"
            fullWidth
            aria-label={`Editar ${nomePremio(premio)}`}
            onClick={() => aoEditar(premio)}
          >
            Editar
          </ActionButton>
          <ActionButton
            variant="dangerOutline"
            fullWidth
            aria-label={`Excluir ${nomePremio(premio)}`}
            onClick={() => aoExcluir(premio)}
          >
            Excluir
          </ActionButton>
        </>
      }
    >
      <p className={styles.desconto}>{premio.desconto}% de desconto</p>
      <p className={styles.pontos}>{premio.pontosNecessarios} pts para resgate</p>
      {pausado && <span className={styles.pausado}>Pausado para clientes</span>}
    </Cartao>
  )
}

export function Fidelidade() {
  const estado = useEstabelecimentoDoGestor()
  const estabelecimento = estado.status === 'pronto' ? estado.estabelecimento : undefined
  const { estado: listaServicos } = useServicosDoEstabelecimento(estabelecimento?.id)
  const { estado: listaPremios, recarregar } = usePremios(Boolean(estabelecimento))

  const [modal, setModal] = useState<ModalAberto>()
  const [excluindo, setExcluindo] = useState(false)
  const [erroExclusao, setErroExclusao] = useState(false)
  const [sucesso, setSucesso] = useState<string>()

  const servicos =
    listaServicos.status === 'pronto' && listaServicos.estabelecimentoId === estabelecimento?.id
      ? listaServicos.servicos
      : undefined
  const erroServicos = listaServicos.status === 'erro'
  const semServicos = servicos?.length === 0
  const fidelidadeDesligada = estabelecimento?.fidelidade === false

  const abrir = (aberto: ModalAberto) => {
    setSucesso(undefined)
    setErroExclusao(false)
    setModal(aberto)
  }

  const aoSalvar = () => {
    setSucesso(modal?.tipo === 'editar' ? 'Prêmio atualizado com sucesso.' : 'Prêmio criado com sucesso.')
    setModal(undefined)
    recarregar()
  }

  const confirmarExclusao = async () => {
    if (modal?.tipo !== 'excluir') return
    setExcluindo(true)
    setErroExclusao(false)
    try {
      await excluirPremio(modal.premio.id)
      setSucesso(`Prêmio ${nomePremio(modal.premio)} excluído com sucesso.`)
      setModal(undefined)
      recarregar()
    } catch {
      setErroExclusao(true)
    } finally {
      setExcluindo(false)
    }
  }

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <h1 className={styles.titulo}>Fidelidade</h1>
        <p className={styles.subtitulo}>
          Gerencie os prêmios que os clientes resgatam com os pontos do estabelecimento.
        </p>
      </header>

      {estado.status === 'carregando' && <Carregando texto="Carregando…" variante="lista" quantidade={3} />}
      {estado.status === 'erro' && (
        <Alert variant="error">
          Não foi possível carregar o seu estabelecimento. Tente novamente mais tarde.
        </Alert>
      )}
      {estado.status === 'semEstabelecimento' && (
        <AvisoSemEstabelecimento acao="criar prêmios de fidelidade" />
      )}

      {estabelecimento && (
        <>
          <div className={styles.acoes}>
            <ActionButton disabled={!servicos || semServicos} onClick={() => abrir({ tipo: 'criar' })}>
              Novo prêmio
            </ActionButton>
          </div>

          {sucesso && <Alert variant="success">{sucesso}</Alert>}

          {fidelidadeDesligada && (
            <Alert variant="warning">
              <strong>Fidelidade desligada.</strong> Ative o programa nos dados do estabelecimento para
              disponibilizar os prêmios aos clientes.{' '}
              <Link to="/gestor/editar-estabelecimento" className={styles.link}>
                Editar dados do estabelecimento
              </Link>
            </Alert>
          )}

          {semServicos && (
            <Alert variant="warning">
              <strong>Nenhum serviço cadastrado.</strong> Cadastre um serviço antes de criar um prêmio.
            </Alert>
          )}

          {erroServicos && (
            <Alert variant="error">
              Não foi possível carregar os serviços. Tente novamente mais tarde.
            </Alert>
          )}

          {listaPremios.status === 'carregando' && (
            <Carregando texto="Carregando prêmios…" variante="lista" quantidade={3} />
          )}
          {listaPremios.status === 'erro' && (
            <Alert variant="error">
              Não foi possível carregar os prêmios. Tente novamente mais tarde.
            </Alert>
          )}

          {listaPremios.status === 'pronto' && (
            <>
              <div className={styles.resumo}>
                <span className={fidelidadeDesligada ? styles.desligado : styles.ativo}>
                  {fidelidadeDesligada ? 'Programa desligado' : 'Programa ativo'}
                </span>
                <span>{contarPremios(listaPremios.premios.length)}</span>
              </div>

              {listaPremios.premios.length > 0 ? (
                <ul className={styles.lista}>
                  {listaPremios.premios.map((premio) => (
                    <li key={premio.id}>
                      <CartaoPremio
                        premio={premio}
                        pausado={fidelidadeDesligada}
                        aoEditar={(escolhido) => abrir({ tipo: 'editar', premio: escolhido })}
                        aoExcluir={(escolhido) => abrir({ tipo: 'excluir', premio: escolhido })}
                      />
                    </li>
                  ))}
                </ul>
              ) : semServicos ? (
                <div className={styles.vazio}>
                  <span className={styles.icone} aria-hidden="true">
                    <Icone nome="tesoura" tamanho={28} />
                  </span>
                  <h2>Nenhum prêmio cadastrado</h2>
                  <p>O prêmio é sempre vinculado a um serviço do estabelecimento.</p>
                  <Link to="/gestor/servicos" className={styles.botaoLink}>
                    Ir para Serviços
                  </Link>
                </div>
              ) : (
                <div className={styles.vazio}>
                  <span className={styles.icone} aria-hidden="true">
                    <Icone nome="presente" tamanho={28} />
                  </span>
                  <h2>Nenhum prêmio cadastrado</h2>
                  <p>Crie um prêmio para os clientes trocarem os pontos por desconto em um serviço.</p>
                </div>
              )}
            </>
          )}
        </>
      )}

      {servicos && (modal?.tipo === 'criar' || modal?.tipo === 'editar') && (
        <ModalPremio
          servicos={servicos}
          premio={modal.tipo === 'editar' ? modal.premio : undefined}
          aoSalvar={aoSalvar}
          aoFechar={() => setModal(undefined)}
        />
      )}

      {modal?.tipo === 'excluir' && (
        <Modal titulo="Excluir prêmio?" aoFechar={() => setModal(undefined)} fechamentoBloqueado={excluindo}>
          <p className={styles.confirmacao}>
            O prêmio <strong>{nomePremio(modal.premio)}</strong> deixará de aparecer para novos resgates.
          </p>
          <div className={styles.resumoPremio}>
            <span className={styles.iconePequeno} aria-hidden="true">
              <Icone nome="presente" tamanho={20} />
            </span>
            <div>
              <strong>{nomePremio(modal.premio)}</strong>
              <p>{modal.premio.pontosNecessarios} pts para resgate</p>
            </div>
          </div>
          <p className={styles.observacao}>
            Resgates já feitos não são afetados: o comprovante continua valendo.
          </p>
          {erroExclusao && (
            <Alert variant="error">Não foi possível excluir o prêmio. Tente novamente.</Alert>
          )}
          <div className={styles.acoesModal}>
            <ActionButton variant="secondary" disabled={excluindo} onClick={() => setModal(undefined)}>
              Cancelar
            </ActionButton>
            <ActionButton
              variant="danger"
              loading={excluindo}
              loadingText="Excluindo…"
              onClick={() => void confirmarExclusao()}
            >
              Excluir
            </ActionButton>
          </div>
        </Modal>
      )}
    </section>
  )
}
