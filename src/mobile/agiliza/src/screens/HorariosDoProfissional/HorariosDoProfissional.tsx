import { Stack, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { EditorHorarios } from '@/components/EditorHorarios/EditorHorarios'
import {
  criarDisponibilidade,
  listarDisponibilidades,
  removerDisponibilidade,
  type Disponibilidade,
} from '@/services/disponibilidadesService'
import { buscarMeuEstabelecimento } from '@/services/estabelecimentoService'
import { ProfissionalError, buscarProfissional } from '@/services/profissionaisService'
import { espacos } from '@/styles/tema'
import type { Funcionamento, HorarioSemanal } from '@/utils/horarios'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoHorarios =
  | { status: 'carregando' }
  | { status: 'erro'; mensagem: string }
  | { status: 'pronto'; nome: string; funcionamento?: Funcionamento; horarios: Disponibilidade[] }

const ERRO_CARGA = 'Não foi possível carregar os horários.'
const TEXTO_VAZIO = 'Nenhum horário semanal cadastrado. Sem horário, o profissional não aparece para os clientes.'

async function carregar(id: string) {
  const estabelecimento = await buscarMeuEstabelecimento()
  if (!estabelecimento) throw new Error('sem estabelecimento')
  const [profissional, horarios] = await Promise.all([
    buscarProfissional(estabelecimento.id, id),
    listarDisponibilidades(id),
  ])
  const { horarioAbertura, horarioFechamento } = estabelecimento
  return {
    nome: `${profissional.nome} ${profissional.sobrenome}`,
    funcionamento: horarioAbertura && horarioFechamento ? { horarioAbertura, horarioFechamento } : undefined,
    horarios,
  }
}

export function HorariosDoProfissional() {
  const styles = useEstilos()
  const cores = useCores()
  const { id, nome } = useLocalSearchParams<{ id: string; nome?: string }>()
  const [estado, setEstado] = useState<EstadoHorarios>({ status: 'carregando' })

  useEffect(() => {
    let ativo = true

    carregar(id)
      .then((dados) => {
        if (ativo) setEstado({ status: 'pronto', ...dados })
      })
      .catch((erro) => {
        if (!ativo) return
        setEstado({ status: 'erro', mensagem: erro instanceof ProfissionalError ? erro.message : ERRO_CARGA })
      })

    return () => {
      ativo = false
    }
  }, [id])

  function mudarHorarios(mudar: (horarios: Disponibilidade[]) => Disponibilidade[]) {
    setEstado((atual) => (atual.status === 'pronto' ? { ...atual, horarios: mudar(atual.horarios) } : atual))
  }

  async function adicionar(horario: HorarioSemanal) {
    const novo = await criarDisponibilidade(id, horario)
    mudarHorarios((horarios) => [...horarios, novo])
  }

  async function remover(idHorario: string) {
    await removerDisponibilidade(idHorario)
    mudarHorarios((horarios) => horarios.filter((horario) => horario.id !== idHorario))
  }

  const titulo = estado.status === 'pronto' ? estado.nome : (nome ?? 'Horários')

  return (
    <>
      <Stack.Screen options={{ title: titulo }} />
      {estado.status === 'carregando' && (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando horários" />
        </View>
      )}
      {estado.status === 'erro' && (
        <View style={styles.pagina}>
          <Alerta variante="erro">{estado.mensagem}</Alerta>
        </View>
      )}
      {estado.status === 'pronto' && (
        <EditorHorarios
          horarios={estado.horarios}
          funcionamento={estado.funcionamento}
          textoVazio={TEXTO_VAZIO}
          aoAdicionar={adicionar}
          aoRemover={remover}
        />
      )}
    </>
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
