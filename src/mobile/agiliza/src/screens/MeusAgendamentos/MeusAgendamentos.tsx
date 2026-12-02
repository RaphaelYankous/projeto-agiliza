import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import { SeletorSegmentado } from '@/components/SeletorSegmentado/SeletorSegmentado'
import {
  AgendamentoError,
  STATUS_AGENDAMENTO,
  cancelarAgendamento,
  listarMeusAgendamentos,
  podeCancelar,
  type AgendamentoDoCliente,
} from '@/services/agendamentosService'
import { listarMinhasAvaliacoes, type AvaliacaoDoCliente } from '@/services/avaliacoesService'
import { espacos } from '@/styles/tema'
import { formatarDataHora } from '@/utils/formatacao'
import { CartaoAgendamento } from './CartaoAgendamento'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type Aba = 'proximos' | 'historico'

type EstadoCarga =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'pronto'; agendamentos: AgendamentoDoCliente[]; falhouRecarga: boolean }

type EstadoAvaliacoes =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'pronto'; avaliacoes: AvaliacaoDoCliente[] }

const ABAS: { valor: Aba; rotulo: string }[] = [
  { valor: 'proximos', rotulo: 'Próximos' },
  { valor: 'historico', rotulo: 'Histórico' },
]

const VAZIO: Record<Aba, { titulo: string; descricao: string }> = {
  proximos: {
    titulo: 'Nenhum agendamento próximo',
    descricao: 'Quando você agendar um serviço, ele aparece aqui.',
  },
  historico: {
    titulo: 'Nenhum agendamento no histórico',
    descricao: 'Atendimentos concluídos e cancelados aparecem aqui.',
  },
}

const MENSAGEM_AGENDADO = 'Agendamento confirmado com sucesso.'

const ERRO_CARGA = 'Não foi possível carregar seus agendamentos. Verifique sua conexão e tente novamente.'

function inicioEmMs(agendamento: AgendamentoDoCliente): number {
  return new Date(agendamento.dataHoraInicio).getTime()
}

export function MeusAgendamentos() {
  const styles = useEstilos()
  const cores = useCores()
  const { agendado } = useLocalSearchParams<{ agendado?: string }>()
  const [agendadoAnterior, setAgendadoAnterior] = useState<string>()
  const [estado, setEstado] = useState<EstadoCarga>({ status: 'carregando' })
  const [estadoAvaliacoes, setEstadoAvaliacoes] = useState<EstadoAvaliacoes>({ status: 'carregando' })
  const [aba, setAba] = useState<Aba>('proximos')
  const [agora, setAgora] = useState(() => new Date())
  const [atualizando, setAtualizando] = useState(false)
  const [sucesso, setSucesso] = useState<string>()
  const [paraCancelar, setParaCancelar] = useState<AgendamentoDoCliente | null>(null)
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false)
  const [cancelando, setCancelando] = useState(false)
  const [erroCancelamento, setErroCancelamento] = useState<string>()
  const ultimaCarga = useRef(0)
  const cancelamentoEmAndamento = useRef(false)

  if (agendado !== agendadoAnterior) {
    setAgendadoAnterior(agendado)
    if (agendado) setSucesso(MENSAGEM_AGENDADO)
  }

  useEffect(() => {
    if (agendado) router.setParams({ agendado: undefined })
  }, [agendado])

  const carregar = useCallback(async () => {
    const carga = ++ultimaCarga.current
    const atual = () => carga === ultimaCarga.current

    const [resultadoAgendamentos, resultadoAvaliacoes] = await Promise.allSettled([
      listarMeusAgendamentos(),
      listarMinhasAvaliacoes(),
    ])
    if (!atual()) return

    setAgora(new Date())

    if (resultadoAgendamentos.status === 'fulfilled') {
      setEstado({
        status: 'pronto',
        agendamentos: resultadoAgendamentos.value,
        falhouRecarga: false,
      })
    } else {
      setEstado((anterior) =>
        anterior.status === 'pronto' ? { ...anterior, falhouRecarga: true } : { status: 'erro' },
      )
    }

    if (resultadoAvaliacoes.status === 'fulfilled') {
      setEstadoAvaliacoes({ status: 'pronto', avaliacoes: resultadoAvaliacoes.value })
    } else {
      setEstadoAvaliacoes((anterior) =>
        anterior.status === 'pronto' ? anterior : { status: 'erro' },
      )
    }

    setAtualizando(false)
  }, [])

  useFocusEffect(
    useCallback(() => {
      void carregar()
      return () => setSucesso(undefined)
    }, [carregar]),
  )

  function atualizar() {
    setSucesso(undefined)
    setAtualizando(true)
    void carregar()
  }

  function tentarNovamente() {
    setEstado({ status: 'carregando' })
    setEstadoAvaliacoes({ status: 'carregando' })
    void carregar()
  }

  function trocarAba(novaAba: Aba) {
    setAba(novaAba)
    setSucesso(undefined)
  }

  function abrirCancelamento(agendamento: AgendamentoDoCliente) {
    setErroCancelamento(undefined)
    setSucesso(undefined)
    setParaCancelar(agendamento)
    setConfirmandoCancelamento(true)
  }

  const fecharCancelamento = useCallback(() => {
    if (cancelamentoEmAndamento.current) return
    setConfirmandoCancelamento(false)
    setErroCancelamento(undefined)
  }, [])

  async function confirmarCancelamento() {
    if (!paraCancelar || cancelando || cancelamentoEmAndamento.current) return
    cancelamentoEmAndamento.current = true
    setCancelando(true)
    setErroCancelamento(undefined)
    try {
      await cancelarAgendamento(paraCancelar.id)
      const canceladoId = paraCancelar.id
      setEstado((atual) =>
        atual.status === 'pronto'
          ? {
              ...atual,
              agendamentos: atual.agendamentos.map((item) =>
                item.id === canceladoId ? { ...item, status: STATUS_AGENDAMENTO.CANCELADO } : item,
              ),
            }
          : atual,
      )
      setSucesso('Agendamento cancelado com sucesso.')
      setConfirmandoCancelamento(false)
    } catch (erro) {
      setErroCancelamento(
        erro instanceof AgendamentoError ? erro.message : 'Ocorreu um erro inesperado. Tente novamente.',
      )
    } finally {
      cancelamentoEmAndamento.current = false
      setCancelando(false)
    }
  }

  function abrirAvaliacao(agendamento: AgendamentoDoCliente) {
    router.push({
      pathname: '/cliente/agendamentos/[id]/avaliar',
      params: { id: agendamento.id },
    })
  }

  const puxarParaAtualizar = (
    <RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />
  )

  if (estado.status === 'carregando') {
    return (
      <View style={styles.centro}>
        <ActivityIndicator
          size="large"
          color={cores.texto}
          accessibilityLabel="Carregando agendamentos"
        />
      </View>
    )
  }

  if (estado.status === 'erro') {
    return (
      <ScrollView
        testID="erro-agendamentos"
        style={styles.pagina}
        contentContainerStyle={styles.conteudoErro}
        refreshControl={puxarParaAtualizar}
      >
        <Alerta variante="erro">{ERRO_CARGA}</Alerta>
        <Botao variante="secundario" larguraTotal onPress={tentarNovamente}>
          Tentar novamente
        </Botao>
      </ScrollView>
    )
  }

  const ehProximo = (agendamento: AgendamentoDoCliente) =>
    podeCancelar(agendamento.status, agendamento.dataHoraInicio, agora)

  const exibidos =
    aba === 'proximos'
      ? estado.agendamentos.filter(ehProximo).sort((a, b) => inicioEmMs(a) - inicioEmMs(b))
      : estado.agendamentos
          .filter((agendamento) => !ehProximo(agendamento))
          .sort((a, b) => inicioEmMs(b) - inicioEmMs(a))

  const notaDoAtendimento = (agendamento: AgendamentoDoCliente) =>
    estadoAvaliacoes.status === 'pronto'
      ? estadoAvaliacoes.avaliacoes.find((avaliacao) => avaliacao.agendamentoId === agendamento.id)?.nota
      : undefined

  // Enquanto as avaliações carregam, o botão "Avaliar" não aparece (evita piscar antes do selo "Avaliado").
  const podeAvaliar = (agendamento: AgendamentoDoCliente) =>
    agendamento.status === STATUS_AGENDAMENTO.CONCLUIDO && estadoAvaliacoes.status !== 'carregando'

  return (
    <View style={styles.pagina}>
      <View style={styles.barraAbas}>
        <SeletorSegmentado
          rotulo="Filtrar agendamentos"
          opcoes={ABAS}
          valor={aba}
          aoAlterar={trocarAba}
        />
      </View>

      <ScrollView
        testID="lista-meus-agendamentos"
        style={styles.listaRolavel}
        contentContainerStyle={styles.conteudo}
        refreshControl={puxarParaAtualizar}
      >
        {estado.falhouRecarga && <Alerta variante="erro">{ERRO_CARGA}</Alerta>}
        {sucesso && <Alerta variante="sucesso">{sucesso}</Alerta>}

        {exibidos.length === 0 ? (
          <EstadoVazio
            icone="calendario"
            titulo={VAZIO[aba].titulo}
            descricao={VAZIO[aba].descricao}
            acao={{ rotulo: 'Encontrar um horário', aoPressionar: () => router.push('/cliente/busca') }}
          />
        ) : (
          <View style={styles.lista} testID="lista-agendamentos">
            {exibidos.map((agendamento) => (
              <CartaoAgendamento
                key={agendamento.id}
                agendamento={agendamento}
                cancelavel={ehProximo(agendamento)}
                aoCancelar={abrirCancelamento}
                notaAvaliacao={notaDoAtendimento(agendamento)}
                avaliavel={podeAvaliar(agendamento)}
                aoAvaliar={abrirAvaliacao}
                agora={agora}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <PainelConfirmacao
        visivel={confirmandoCancelamento}
        titulo="Cancelar agendamento?"
        descricao="O horário volta a ficar livre para outros clientes."
        detalhes={
          paraCancelar
            ? [
                { rotulo: 'Estabelecimento', valor: paraCancelar.estabelecimento.nome },
                { rotulo: 'Serviço', valor: paraCancelar.servico.nome },
                {
                  rotulo: 'Profissional',
                  valor: `${paraCancelar.profissional.nome} ${paraCancelar.profissional.sobrenome}`.trim(),
                },
                { rotulo: 'Data e horário', valor: formatarDataHora(paraCancelar.dataHoraInicio, agora) },
              ]
            : []
        }
        erro={erroCancelamento}
        rotuloConfirmar="Cancelar agendamento"
        rotuloCancelar="Manter agendamento"
        varianteConfirmar="perigo"
        carregando={cancelando}
        textoCarregando="Cancelando…"
        aoConfirmar={() => void confirmarCancelamento()}
        aoFechar={fecharCancelamento}
      />
    </View>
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
  conteudoErro: {
    flexGrow: 1,
    gap: espacos.md,
    padding: espacos.md,
  },
  barraAbas: {
    paddingVertical: espacos.sm,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
    borderBottomWidth: 1,
    borderBottomColor: cores.borda,
  },
  listaRolavel: {
    flex: 1,
  },
  conteudo: {
    flexGrow: 1,
    gap: espacos.md,
    padding: espacos.md,
    paddingBottom: espacos.xl,
  },
  lista: {
    gap: espacos.sm,
  },
}))
