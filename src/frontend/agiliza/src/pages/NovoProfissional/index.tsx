import { useNavigate } from 'react-router'
import { Alert } from '../../components/Alert'
import type { AvisoNavegacao } from '../../components/AppLayout'
import { AvisoSemEstabelecimento } from '../../components/AvisoSemEstabelecimento'
import { FormularioProfissional, type ValoresProfissional } from '../../components/FormularioProfissional'
import { useEstabelecimentoDoGestor } from '../../hooks/useEstabelecimentoDoGestor'
import { cadastrarProfissional } from '../../services/profissionaisService'
import styles from './NovoProfissional.module.css'

export function NovoProfissional() {
  const navigate = useNavigate()
  const estado = useEstabelecimentoDoGestor()

  const cadastrar = (estabelecimentoId: string) => async (valores: ValoresProfissional) => {
    await cadastrarProfissional(estabelecimentoId, valores)
    const aviso: AvisoNavegacao = {
      tipo: 'success',
      mensagem: `Profissional ${valores.nome.trim()} ${valores.sobrenome.trim()} cadastrado com sucesso.`,
    }
    navigate('/', { state: { aviso } })
  }

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <h1 className={styles.titulo}>Novo profissional</h1>
        {estado.status === 'pronto' && (
          <p className={styles.instrucao}>Cadastre a equipe do seu estabelecimento.</p>
        )}
      </header>

      {estado.status === 'carregando' && <p className={styles.carregando}>Carregando…</p>}
      {estado.status === 'erro' && (
        <Alert variant="error">
          Não foi possível carregar o seu estabelecimento. Tente novamente mais tarde.
        </Alert>
      )}
      {estado.status === 'semEstabelecimento' && <AvisoSemEstabelecimento />}
      {estado.status === 'pronto' && (
        <FormularioProfissional
          modo="cadastro"
          estabelecimentoId={estado.estabelecimento.id}
          textoEnviar="Cadastrar profissional"
          textoEnviando="Cadastrando…"
          aoEnviar={cadastrar(estado.estabelecimento.id)}
          aoCancelar={() => navigate('/gestor/profissionais')}
        />
      )}
    </section>
  )
}
