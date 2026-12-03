import { useState } from 'react'
import { Avaliacoes } from '../../components/Avaliacoes'
import { AvisoSemEstabelecimento } from '../../components/AvisoSemEstabelecimento'
import { Carregando } from '../../components/Carregando'
import { EstadoVazio } from '../../components/EstadoVazio'
import { useEstabelecimentoDoGestor } from '../../hooks/useEstabelecimentoDoGestor'
import styles from './AvaliacoesGestor.module.css'

/** O gestor acompanha as avaliações do estabelecimento e responde publicamente. */
export function AvaliacoesGestor() {
  const estado = useEstabelecimentoDoGestor()
  const [filtro, setFiltro] = useState<'todas' | 'sem-resposta'>('todas')

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <div>
          <h1>Avaliações</h1>
          <p>Veja o que os clientes dizem e responda: respostas aparecem para todos na página do estabelecimento.</p>
        </div>
        {estado.status === 'pronto' && (
          <div className={styles.filtro} role="radiogroup" aria-label="Filtrar avaliações">
            {(['todas', 'sem-resposta'] as const).map((opcao) => (
              <button key={opcao} type="button" role="radio" aria-checked={filtro === opcao}
                className={filtro === opcao ? styles.ativo : ''} onClick={() => setFiltro(opcao)}>
                {opcao === 'todas' ? 'Todas' : 'Sem resposta'}
              </button>
            ))}
          </div>
        )}
      </header>

      {estado.status === 'carregando' && <Carregando texto="Carregando…" variante="lista" quantidade={3} />}
      {estado.status === 'erro' && <EstadoVazio icone="erro" titulo="Não foi possível carregar o seu estabelecimento." compacto />}
      {estado.status === 'semEstabelecimento' && <AvisoSemEstabelecimento acao="receber avaliações" />}
      {estado.status === 'pronto' && (
        <div className={styles.cartao}>
          <Avaliacoes estabelecimentoId={estado.estabelecimento.id} gestor filtro={filtro} />
        </div>
      )}
    </section>
  )
}
