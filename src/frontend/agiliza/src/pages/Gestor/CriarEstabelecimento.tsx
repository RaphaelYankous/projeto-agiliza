import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import type { AvisoNavegacao } from '../../components/AppLayout'
import {
  FormularioEstabelecimento,
  type ValoresEstabelecimento,
} from '../../components/FormularioEstabelecimento'
import { useEstabelecimentoDoGestor } from '../../hooks/useEstabelecimentoDoGestor'
import {
  AVISO_FOTO_NAO_SALVA,
  cadastrarEstabelecimento,
  enviarFotoDoNovoEstabelecimento,
} from '../../services/estabelecimentoService'
import styles from './CriarEstabelecimento.module.css'

export function CriarEstabelecimento() {
  const estado = useEstabelecimentoDoGestor()

  if (estado.status === 'pronto') return <Navigate to="/gestor" replace />

  if (estado.status === 'semEstabelecimento') return <FormularioCriacao />

  return (
    <div className={styles.tela}>
      <h2>Criar Estabelecimento</h2>
      {estado.status === 'carregando' ? (
        <p role="status" className={styles.carregando}>Carregando…</p>
      ) : (
        <Alert variant="error">
          Não foi possível carregar o seu estabelecimento. Tente novamente mais tarde.
        </Alert>
      )}
    </div>
  )
}

function FormularioCriacao() {
  const navigate = useNavigate()
  const [sucesso, setSucesso] = useState(false)

  const criar = async (valores: ValoresEstabelecimento, foto?: File) => {
    const criado = await cadastrarEstabelecimento(valores)
    const fotoSalva = await enviarFotoDoNovoEstabelecimento(criado.id, foto)
    if (!fotoSalva) {
      const aviso: AvisoNavegacao = { tipo: 'success', mensagem: AVISO_FOTO_NAO_SALVA }
      navigate('/gestor', { state: { aviso } })
      return
    }
    setSucesso(true)
    navigate('/gestor')
  }

  if (sucesso) {
    return (
      <div className={styles.telaSucesso}>
        <h2>Estabelecimento criado com sucesso!</h2>
        <p>Seu estabelecimento agora está cadastrado no sistema.</p>
        <ActionButton onClick={() => navigate('/gestor')}>Voltar ao painel</ActionButton>
      </div>
    )
  }

  return (
    <div className={styles.tela}>
      <h2>Criar Estabelecimento</h2>
      <FormularioEstabelecimento
        textoEnviar="Criar estabelecimento"
        textoEnviando="Criando estabelecimento…"
        aoEnviar={criar}
        aoCancelar={() => navigate('/gestor')}
      />
    </div>
  )
}
