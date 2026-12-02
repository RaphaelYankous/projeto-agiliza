import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { FormularioCliente } from '@/components/FormularioCliente/FormularioCliente'
import {
  ClienteError,
  atualizarMeusDados,
  buscarMeusDados,
  consultarFoto,
  type DadosCliente,
  type DadosEdicaoCliente,
} from '@/services/perfilClienteService'
import { espacos } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoMeusDados =
  | { status: 'carregando' }
  | { status: 'erro'; mensagem: string }
  | { status: 'pronto'; dados: DadosCliente; foto: string | null }

const ERRO_CARGA = 'Não foi possível carregar seus dados. Tente novamente mais tarde.'
export const AVISO_DADOS_SALVOS = 'Seus dados foram atualizados.'

export function MeusDadosCliente() {
  const styles = useEstilos()
  const cores = useCores()
  const [estado, setEstado] = useState<EstadoMeusDados>({ status: 'carregando' })

  useEffect(() => {
    let ativo = true

    Promise.all([buscarMeusDados(), consultarFoto().catch(() => null)])
      .then(([dados, foto]) => {
        if (ativo) setEstado({ status: 'pronto', dados, foto })
      })
      .catch((erro) => {
        if (ativo) setEstado({ status: 'erro', mensagem: erro instanceof ClienteError ? erro.message : ERRO_CARGA })
      })

    return () => {
      ativo = false
    }
  }, [])

  if (estado.status === 'carregando') {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando seus dados" />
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

  const { dados, foto } = estado

  async function salvar(valores: DadosEdicaoCliente) {
    await atualizarMeusDados(dados.id, valores)
    router.dismissTo({ pathname: '/cliente/perfil', params: { aviso: AVISO_DADOS_SALVOS } })
  }

  return <FormularioCliente valoresIniciais={dados} fotoAtual={foto} aoEnviar={salvar} />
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
