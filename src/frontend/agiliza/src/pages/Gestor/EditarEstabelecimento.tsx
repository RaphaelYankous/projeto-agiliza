import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import {
  FormularioEstabelecimento,
  type ValoresEstabelecimento,
  type ValoresIniciaisEstabelecimento,
} from '../../components/FormularioEstabelecimento'
import {
  FotoEstabelecimentoError,
  atualizarEstabelecimento,
  enviarFotoEstabelecimento,
  urlFotoEstabelecimento,
} from '../../services/estabelecimentoService'
import styles from './CriarEstabelecimento.module.css'

type EstabelecimentoRecebido = ValoresIniciaisEstabelecimento & {
  id: string | number
  fotoAtualizadaEm?: string | null
}

export function EditarEstabelecimento() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sucesso, setSucesso] = useState(false)
  const estabelecimento = (location.state?.estabelecimento ??
    null) as EstabelecimentoRecebido | null

  if (!estabelecimento) return <Navigate to="/gestor/criar-estabelecimento" replace />

  const id = String(estabelecimento.id)

  const salvar = async (valores: ValoresEstabelecimento, foto?: File) => {
    if (foto) {
      try {
        await enviarFotoEstabelecimento(id, foto)
      } catch (erro) {
        throw erro instanceof FotoEstabelecimentoError
          ? erro
          : new FotoEstabelecimentoError('Não foi possível enviar a foto. Tente novamente.')
      }
    }
    await atualizarEstabelecimento(id, valores)
    setSucesso(true)
    navigate('/gestor', { replace: true })
  }

  if (sucesso) {
    return (
      <div className={styles.telaSucesso}>
        <h2>Estabelecimento salvo com sucesso!</h2>
        <p>As informações foram atualizadas.</p>
        <ActionButton onClick={() => navigate('/gestor')}>Voltar ao painel</ActionButton>
      </div>
    )
  }

  return (
    <div className={styles.tela}>
      <h2>Editar Estabelecimento</h2>
      <FormularioEstabelecimento
        valoresIniciais={estabelecimento}
        fotoAtual={urlFotoEstabelecimento(id, estabelecimento.fotoAtualizadaEm)}
        textoEnviar="Salvar alterações"
        textoEnviando="Salvando alterações…"
        aoEnviar={salvar}
        aoCancelar={() => navigate('/gestor')}
      />
    </div>
  )
}
