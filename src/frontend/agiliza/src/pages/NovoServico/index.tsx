import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert } from '../../components/Alert'
import type { AvisoNavegacao } from '../../components/AppLayout'
import { AvisoSemEstabelecimento } from '../../components/AvisoSemEstabelecimento'
import { FormularioServico, type ValoresServico } from '../../components/FormularioServico'
import { SelecaoEstabelecimento } from '../../components/SelecaoEstabelecimento'
import { useEstabelecimentosDoGestor } from '../../hooks/useEstabelecimentosDoGestor'
import { cadastrarServico } from '../../services/servicosService'
import styles from './NovoServico.module.css'

export function NovoServico() {
  const navigate = useNavigate()
  const estado = useEstabelecimentosDoGestor()
  const [estabelecimentoId, setEstabelecimentoId] = useState('')

  const estabelecimentoSelecionado =
    estabelecimentoId ||
    (estado.status === 'pronto' ? (estado.estabelecimentos[0]?.id ?? '') : '')

  const cadastrar = (id: string) => async (valores: ValoresServico) => {
    const servico = await cadastrarServico(id, valores)
    const aviso: AvisoNavegacao = {
      tipo: 'success',
      mensagem: `Serviço ${servico.nome} cadastrado com sucesso.`,
    }
    navigate('/gestor/servicos', { state: { aviso } })
  }

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <h1 className={styles.titulo}>Novo serviço</h1>
        {estado.status === 'pronto' && (
          <p className={styles.instrucao}>Monte o catálogo do estabelecimento com preços e duração.</p>
        )}
      </header>

      {estado.status === 'carregando' && <p className={styles.carregando}>Carregando…</p>}
      {estado.status === 'erro' && (
        <Alert variant="error">
          Não foi possível carregar os seus estabelecimentos. Tente novamente mais tarde.
        </Alert>
      )}
      {estado.status === 'semEstabelecimento' && <AvisoSemEstabelecimento />}

      {estado.status === 'pronto' && (
        <>
          <section className={styles.seletor}>
            <SelecaoEstabelecimento
              opcoes={estado.estabelecimentos}
              valor={estabelecimentoSelecionado}
              aoSelecionar={setEstabelecimentoId}
            />
          </section>

          <FormularioServico
            textoEnviar="Cadastrar serviço"
            textoEnviando="Cadastrando…"
            aoEnviar={cadastrar(estabelecimentoSelecionado)}
            aoCancelar={() => navigate('/gestor/servicos')}
          />
        </>
      )}
    </section>
  )
}
