import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { FormularioProfissional, type ValoresProfissional } from '@/components/FormularioProfissional/FormularioProfissional'
import {
  ProfissionalError,
  atualizarProfissional,
  buscarProfissional,
  enviarFotoProfissional,
  type DadosNovoProfissional,
  type ProfissionalDetalhe,
} from '@/services/profissionaisService'
import { espacos } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoProfissional =
  | { status: 'carregando' }
  | { status: 'erro'; mensagem: string }
  | { status: 'pronto'; profissional: ProfissionalDetalhe }

const ERRO_CARGA = 'Não foi possível carregar o profissional. Tente novamente mais tarde.'

function valoresIniciais(profissional: ProfissionalDetalhe): DadosNovoProfissional {
  return {
    nome: profissional.nome,
    sobrenome: profissional.sobrenome,
    email: profissional.email,
    cpf: profissional.cpf,
    telefone: profissional.telefone,
    senha: '',
    servicoIds: profissional.servicos.map((servico) => servico.id),
  }
}

function avisoDaEdicao(nome: string, fotoSalva: boolean): string {
  return fotoSalva
    ? `Profissional ${nome} atualizado com sucesso.`
    : `Dados de ${nome} salvos, mas a foto não foi salva. Tente enviar a foto de novo.`
}

export function EditarProfissional() {
  const styles = useEstilos()
  const cores = useCores()
  const { id, estabelecimentoId } = useLocalSearchParams<{ id: string; estabelecimentoId: string }>()
  const [estado, setEstado] = useState<EstadoProfissional>({ status: 'carregando' })

  useEffect(() => {
    let ativo = true

    buscarProfissional(estabelecimentoId, id)
      .then((profissional) => {
        if (ativo) setEstado({ status: 'pronto', profissional })
      })
      .catch((erro) => {
        if (!ativo) return
        setEstado({ status: 'erro', mensagem: erro instanceof ProfissionalError ? erro.message : ERRO_CARGA })
      })

    return () => {
      ativo = false
    }
  }, [estabelecimentoId, id])

  async function salvar(valores: ValoresProfissional) {
    await atualizarProfissional(estabelecimentoId, id, valores)
    let fotoSalva = true
    if (valores.foto) {
      fotoSalva = await enviarFotoProfissional(estabelecimentoId, id, valores.foto).then(
        () => true,
        () => false,
      )
    }
    const nome = `${valores.nome.trim()} ${valores.sobrenome.trim()}`
    router.dismissTo({ pathname: '/gestor/profissionais', params: { aviso: avisoDaEdicao(nome, fotoSalva) } })
  }

  if (estado.status === 'carregando') {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando profissional" />
      </View>
    )
  }

  if (estado.status === 'erro') {
    return (
      <View style={styles.pagina}>
        <Alerta variante="erro">{estado.mensagem}</Alerta>
      </View>
    )
  }

  return (
    <FormularioProfissional
      modo="edicao"
      estabelecimentoId={estabelecimentoId}
      valoresIniciais={valoresIniciais(estado.profissional)}
      fotoAtual={estado.profissional.foto}
      textoEnviar="Salvar alterações"
      textoEnviando="Salvando…"
      aoEnviar={salvar}
    />
  )
}

const useEstilos = criarEstilos((cores) => ({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.fundo,
  },
  pagina: {
    flex: 1,
    padding: espacos.md,
    backgroundColor: cores.fundo,
  },
}))
