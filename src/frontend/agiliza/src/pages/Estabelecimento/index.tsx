import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Alert } from '../../components/Alert'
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
import { listarProfissionaisPublicos, type ProfissionalDaLista } from '../../services/profissionaisService'
import { listarDisponibilidadesPublicas } from '../../services/agendaProfissionalService'
import { listarFotosGaleria, type FotoGaleria } from '../../services/galeriaService'
import styles from './Estabelecimento.module.css'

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
  const [profissionais, setProfissionais] = useState<ProfissionalDaLista[]>([])
  const [servicoSelecionado, setServicoSelecionado] = useState('')
  const [profissionalSelecionado, setProfissionalSelecionado] = useState('')
  const [profissionaisDisponiveis, setProfissionaisDisponiveis] = useState<string[]>([])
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
            .then(async ([listaServicos, listaProfissionais]) => {
              if (ativo) {
                setServicos(listaServicos)
                setProfissionais(listaProfissionais)
                setServicoSelecionado(listaServicos[0]?.id ?? listaProfissionais[0]?.servicos[0]?.id ?? '')
                const disponibilidades = await Promise.all(listaProfissionais.map(async (profissional) =>
                  listarDisponibilidadesPublicas(profissional.id).catch(() => []),
                ))
                const idsDisponiveis = listaProfissionais
                  .filter((_, indice) => disponibilidades[indice].some((item) => item.ativo))
                  .map((profissional) => profissional.id)
                setProfissionaisDisponiveis(idsDisponiveis)
                setProfissionalSelecionado(idsDisponiveis[0] ?? '')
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
    return <p className={styles.aviso}>Carregando estabelecimento…</p>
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
  const profissional = profissionais.find((item) => item.id === profissionalSelecionado)
  const servico = servicos.find((item) => item.id === servicoSelecionado) ?? profissional?.servicos[0] ?? servicos[0]
  const fotosGaleria = galeria?.id === estabelecimento.id ? galeria.fotos : []

  return (
    <section className={styles.pagina}>
      <Link to="/buscar" className={styles.voltar}>
        <Icone nome="voltar" tamanho={16} />
        Voltar para a busca
      </Link>

      <FotoEstabelecimento
        className={styles.capa}
        id={estabelecimento.id}
        nome={estabelecimento.nome}
        fotoAtualizadaEm={estabelecimento.fotoAtualizadaEm}
        tamanhoIcone={56}
      />

      <header className={styles.cabecalho}>
        <div className={styles.tituloLinha}>
          <h1 className={styles.titulo}>{estabelecimento.nome}</h1>
          {estabelecimento.fidelidade && (
            <span className={styles.selo}>Programa de fidelidade</span>
          )}
        </div>
        {estabelecimento.descricao && (
          <p className={styles.descricao}>{estabelecimento.descricao}</p>
        )}
      </header>

      <div className={styles.faixaFotos}>
        {(estabelecimento.fotos ?? []).length > 0 ? estabelecimento.fotos?.map((foto) => (
          <img key={foto} src={foto} alt={`Foto de ${estabelecimento.nome}`} />
        )) : <div className={styles.faixaFotosVazia} aria-hidden="true">{estabelecimento.nome.slice(0, 2).toUpperCase()}</div>}
      </div>

      <div className={styles.cartao}>
        <div className={styles.campo}>
          <span className={styles.rotulo}>Endereço</span>
          <span className={styles.valor}>
            <Icone nome="local" tamanho={18} />
            {estabelecimento.endereco}
          </span>
        </div>

        <div className={styles.campo}>
          <span className={styles.rotulo}>Telefone</span>
          <span className={styles.valor}>{estabelecimento.telefone}</span>
        </div>

        <div className={styles.campo}>
          <span className={styles.rotulo}>Horário de funcionamento</span>
          <span className={styles.valor}>
            {formatarHorario(estabelecimento.horarioAbertura)} às{' '}
            {formatarHorario(estabelecimento.horarioFechamento)}
          </span>
        </div>

        <div className={styles.campo}>
          <span className={styles.rotulo}>E-mail</span>
          <span className={styles.valor}>{estabelecimento.email}</span>
        </div>

        {estabelecimento.redeSocial && estabelecimento.redeSocial.length > 0 && (
          <div className={styles.campo}>
            <span className={styles.rotulo}>Redes sociais</span>
            <span className={styles.valor}>
              {estabelecimento.redeSocial.map((rede) => {
                const url = urlSegura(rede)
                return url ? (
                  <a
                    key={rede}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.linkRede}
                  >
                    {rede}
                  </a>
                ) : (
                  <span key={rede}>{rede}</span>
                )
              })}
            </span>
          </div>
        )}
      </div>

      {fotosGaleria.length > 0 && (
        <section className={styles.galeria} aria-labelledby="titulo-galeria">
          <h2 id="titulo-galeria" className={styles.tituloGaleria}>
            Fotos
          </h2>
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

      <section className={styles.escolha}>
        <h2>Nossos serviços</h2>
        <p>Escolha primeiro o serviço, depois o profissional e o horário.</p>
        <div className={styles.opcoes}>
          {servicos.map((item) => <button key={item.id} type="button" className={item.id === servicoSelecionado ? styles.opcaoAtiva : ''} onClick={() => setServicoSelecionado(item.id)}>
            <strong>{item.nome}</strong><small>{item.preco ? `R$ ${(item.preco / 100).toFixed(2).replace('.', ',')}` : ''} · {item.duracao} min</small>
          </button>)}
        </div>
        {profissionais.length > 0 && <>
          <h2>Escolha o profissional</h2>
          <div className={styles.opcoes}>
            {profissionais.map((item) => {
              const disponivel = profissionaisDisponiveis.includes(item.id)
              return <button key={item.id} type="button" disabled={!disponivel} className={item.id === profissionalSelecionado ? styles.opcaoAtiva : ''} onClick={() => setProfissionalSelecionado(item.id)}>
              {item.foto ? <img src={item.foto} alt="" /> : <span>{item.nome.slice(0, 1)}</span>}
              <strong>{item.nome} {item.sobrenome}{!disponivel && ' · Indisponível'}</strong>
            </button>})}
          </div>
        </>}
      </section>

      <section className={styles.agendamento}>
        <div>
          <h2>Agende seu atendimento</h2>
          <p>Escolha um serviço e encontre o melhor horário para você.</p>
        </div>
        <button
          type="button"
          className={styles.botaoAgendar}
          disabled={!profissional || !servico}
          onClick={() => profissional && servico && navigate(`/cliente/horarios?estabelecimentoId=${estabelecimento.id}&profissionalId=${profissional.id}&servicoId=${servico.id}`, { state: { origem: `/estabelecimentos/${estabelecimento.id}` } })}
        >
          {profissional && servico ? 'Agendar horário' : 'Agendamento indisponível'}
        </button>
      </section>
    </section>
  )
}
