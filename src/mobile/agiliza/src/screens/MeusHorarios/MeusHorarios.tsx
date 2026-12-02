import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { EditorHorarios } from '@/components/EditorHorarios/EditorHorarios'
import {
  criarMinhaDisponibilidade,
  listarMinhasDisponibilidades,
  removerMinhaDisponibilidade,
  type Disponibilidade,
} from '@/services/disponibilidadesService'
import { buscarMeuFuncionamento } from '@/services/perfilProfissionalService'
import { espacos } from '@/styles/tema'
import type { Funcionamento, HorarioSemanal } from '@/utils/horarios'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoHorarios =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'pronto'; horarios: Disponibilidade[]; funcionamento?: Funcionamento; falhouRecarga: boolean }

const ERRO_CARGA = 'Não foi possível carregar os horários.'
const TEXTO_VAZIO = 'Nenhum horário semanal cadastrado. Sem horário, você não aparece para os clientes.'

export function MeusHorarios() {
  const styles = useEstilos()
  const cores = useCores()
  const [estado, setEstado] = useState<EstadoHorarios>({ status: 'carregando' })
  const [atualizando, setAtualizando] = useState(false)
  const ultimaCarga = useRef(0)

  const carregar = useCallback(async () => {
    const carga = ++ultimaCarga.current
    const atual = () => carga === ultimaCarga.current
    try {
      const [horarios, funcionamento] = await Promise.all([listarMinhasDisponibilidades(), buscarMeuFuncionamento()])
      if (atual()) setEstado({ status: 'pronto', horarios, funcionamento, falhouRecarga: false })
    } catch {
      if (!atual()) return
      setEstado((anterior) =>
        anterior.status === 'pronto' ? { ...anterior, falhouRecarga: true } : { status: 'erro' },
      )
    } finally {
      if (atual()) setAtualizando(false)
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      void carregar()
    }, [carregar]),
  )

  function atualizar() {
    setAtualizando(true)
    void carregar()
  }

  function mudarHorarios(mudar: (horarios: Disponibilidade[]) => Disponibilidade[]) {
    setEstado((atual) => (atual.status === 'pronto' ? { ...atual, horarios: mudar(atual.horarios) } : atual))
  }

  async function adicionar(horario: HorarioSemanal) {
    const novo = await criarMinhaDisponibilidade(horario)
    mudarHorarios((horarios) => [...horarios, novo])
  }

  async function remover(id: string) {
    await removerMinhaDisponibilidade(id)
    mudarHorarios((horarios) => horarios.filter((horario) => horario.id !== id))
  }

  const puxarParaAtualizar = <RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />

  if (estado.status === 'carregando') {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando horários" />
      </View>
    )
  }

  if (estado.status === 'erro') {
    return (
      <ScrollView
        testID="erro-horarios"
        style={styles.pagina}
        contentContainerStyle={styles.conteudo}
        refreshControl={puxarParaAtualizar}
      >
        <Alerta variante="erro">{ERRO_CARGA}</Alerta>
      </ScrollView>
    )
  }

  return (
    <EditorHorarios
      horarios={estado.horarios}
      funcionamento={estado.funcionamento}
      textoVazio={TEXTO_VAZIO}
      aoAdicionar={adicionar}
      aoRemover={remover}
      refreshControl={puxarParaAtualizar}
      cabecalho={estado.falhouRecarga && <Alerta variante="erro">{ERRO_CARGA}</Alerta>}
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
    backgroundColor: cores.fundo,
  },
  conteudo: {
    flexGrow: 1,
    padding: espacos.md,
  },
}))
