import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { BotaoFavorito } from '../../components/BotaoFavorito'
import { FotoEstabelecimento } from '../../components/FotoEstabelecimento'
import { Icone } from '../../components/Icone'
import { useFavoritos } from '../../contexts/FavoritosContext'
import type { EstabelecimentoBusca } from '../../services/estabelecimentoService'
import { listarFavoritos, listarRecentes, type AgendamentoRecente } from '../../services/favoritosService'
import { formatarNota, formatarPreco } from '../../utils/formatacao'
import styles from './DestaquesCliente.module.css'

function tempoDesde(iso: string) {
  const dias = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000))
  if (dias < 1) return 'hoje'
  if (dias === 1) return 'ontem'
  if (dias < 30) return `há ${dias} dias`
  const meses = Math.round(dias / 30)
  return meses === 1 ? 'há 1 mês' : `há ${meses} meses`
}

/** "Agende de novo" (serviços já feitos) e os estabelecimentos favoritos do cliente. */
export function DestaquesCliente() {
  const { versao } = useFavoritos()
  const [recentes, setRecentes] = useState<AgendamentoRecente[]>([])
  const [favoritos, setFavoritos] = useState<EstabelecimentoBusca[]>([])

  useEffect(() => {
    let ativo = true
    listarRecentes().then((lista) => { if (ativo) setRecentes(lista) }).catch(() => {})
    return () => { ativo = false }
  }, [])

  useEffect(() => {
    let ativo = true
    listarFavoritos().then((lista) => { if (ativo) setFavoritos(lista) }).catch(() => {})
    return () => { ativo = false }
  }, [versao])

  if (recentes.length === 0 && favoritos.length === 0) return null

  return (
    <div className={styles.destaques}>
      {recentes.length > 0 && (
        <section aria-labelledby="titulo-recentes">
          <h2 id="titulo-recentes" className={styles.titulo}>
            <Icone nome="desfazer" tamanho={18} /> Agende de novo
          </h2>
          <ul className={styles.trilho}>
            {recentes.map((item, indice) => (
              <motion.li key={`${item.servico.id}-${item.profissional.id}`} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: indice * 0.05 }}>
                <Link
                  className={styles.recente}
                  to={`/cliente/horarios?estabelecimentoId=${item.estabelecimento.id}&profissionalId=${item.profissional.id}&servicoId=${item.servico.id}`}
                  state={{ origem: '/' }}
                >
                  <span className={styles.recenteServico}>{item.servico.nome}</span>
                  <span className={styles.recenteDetalhe}>com {item.profissional.nome}</span>
                  <span className={styles.recenteLocal}><Icone nome="loja" tamanho={14} /> {item.estabelecimento.nome}</span>
                  <span className={styles.recenteRodape}>
                    <small>Última vez {tempoDesde(item.ultimaVez)}</small>
                    <strong>{formatarPreco(item.servico.preco)} <Icone nome="seta-direita" tamanho={14} /></strong>
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </section>
      )}

      {favoritos.length > 0 && (
        <section aria-labelledby="titulo-favoritos">
          <h2 id="titulo-favoritos" className={styles.titulo}>
            <Icone nome="coracao" tamanho={18} /> Seus favoritos
          </h2>
          <ul className={styles.trilho}>
            {favoritos.map((item, indice) => (
              <motion.li key={item.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: indice * 0.05 }}>
                <Link to={`/estabelecimentos/${item.id}`} className={styles.favorito}>
                  <span className={styles.favoritoFoto}>
                    <FotoEstabelecimento id={item.id} nome={item.nome} fotoAtualizadaEm={item.fotoAtualizadaEm} alt="" carregamento="lazy" tamanhoIcone={28} />
                    <BotaoFavorito estabelecimentoId={item.id} nome={item.nome} flutuante />
                  </span>
                  <span className={styles.favoritoNome}>{item.nome}</span>
                  <span className={styles.favoritoInfo}>
                    <Icone nome="estrela" tamanho={13} preenchido />
                    {item.avaliacaoMedia !== null ? formatarNota(item.avaliacaoMedia) : 'Novo'}
                    {item.abertoAgora !== undefined && (
                      <em className={item.abertoAgora ? styles.aberto : styles.fechado}>{item.abertoAgora ? 'Aberto' : 'Fechado'}</em>
                    )}
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
