import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Alert } from '../../components/Alert'
import { FotoEstabelecimento } from '../../components/FotoEstabelecimento'
import { GaleriaAmpliada } from '../../components/GaleriaAmpliada'
import { GaleriaFotos } from '../../components/GaleriaFotos'
import { Icone } from '../../components/Icone'
import {
  buscarEstabelecimentoPorId,
  type EstabelecimentoDetalhe,
} from '../../services/estabelecimentoService'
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
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' })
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
        if (ativo) setEstado({ status: 'pronto', estabelecimento })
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
    </section>
  )
}
