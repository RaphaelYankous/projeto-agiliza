import { router, useFocusEffect } from 'expo-router'
import { useCallback, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Etiqueta } from '@/components/Etiqueta/Etiqueta'
import { Icone } from '@/components/Icone/Icone'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import { PainelInferior } from '@/components/PainelInferior/PainelInferior'
import { consultarMinhaAgenda, mensagemDeErroDaAgenda, type AgendaDoDia, type AgendamentoDaAgenda } from '@/services/agendaProfissionalService'
import {
  AgendamentoError,
  STATUS_AGENDAMENTO,
  cancelarAgendamento,
  marcarNaoCompareceu,
  podeCancelar,
  podeMarcarNaoCompareceu,
  type StatusAgendamento,
} from '@/services/agendamentosService'
import { criarBloqueio, mensagemDeErroDeBloqueio, removerBloqueio } from '@/services/bloqueiosService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { dataDeHoje, formatarData, formatarParaISO } from '@/utils/datas'
import { horaDoMinuto, montarGrade, type HorarioDaGrade } from '@/utils/gradeAgenda'
import { minutosDoDia } from '@/utils/horarios'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoAgenda =
  | { status: 'carregando' }
  | { status: 'erro'; mensagem: string }
  | { status: 'pronto'; agenda: AgendaDoDia; falhouRecarga: boolean }

type AcaoAtendimento = 'cancelar' | 'naoCompareceu'

type AcaoPendente = {
  acao: AcaoAtendimento
  agendamento: AgendamentoDaAgenda
}

type Mensagem = {
  variante: 'erro' | 'sucesso'
  texto: string
}

const ERRO_RECARGA = 'Não foi possível atualizar a agenda.'
const ERRO_SALVAR = 'Não foi possível salvar o bloqueio.'
const ERRO_REMOVER = 'Não foi possível remover o bloqueio.'
const SUCESSO_BLOQUEIO = 'Horário bloqueado com sucesso.'
const SUCESSO_REMOVER = 'Bloqueio removido.'
const SUCESSO_CANCELAMENTO = 'Agendamento cancelado com sucesso.'
const SUCESSO_NAO_COMPARECEU = 'Atendimento marcado como não compareceu.'

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const ROTULO_STATUS: Record<StatusAgendamento, string> = {
  [STATUS_AGENDAMENTO.PENDENTE]: 'pendente',
  [STATUS_AGENDAMENTO.CONCLUIDO]: 'concluído',
  [STATUS_AGENDAMENTO.CANCELADO]: 'cancelado',
  [STATUS_AGENDAMENTO.NAO_COMPARECEU]: 'não compareceu',
}

const VARIANTE_STATUS: Record<StatusAgendamento, 'destaque' | 'sucesso' | 'perigo' | 'neutro'> = {
  [STATUS_AGENDAMENTO.PENDENTE]: 'destaque',
  [STATUS_AGENDAMENTO.CONCLUIDO]: 'sucesso',
  [STATUS_AGENDAMENTO.CANCELADO]: 'perigo',
  [STATUS_AGENDAMENTO.NAO_COMPARECEU]: 'neutro',
}

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

function diasDaSemana(dia: string): Date[] {
  const [ano, mes, diaDoMes] = dia.split('-').map(Number)
  const inicio = new Date(ano, mes - 1, diaDoMes)
  inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, indice) => {
    const data = new Date(inicio)
    data.setDate(inicio.getDate() + indice)
    return data
  })
}

function nomeMes(data: Date): string {
  const mes = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(data)
  return `${capitalizar(mes)} ${data.getFullYear()}`
}

function dataPorExtenso(data: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(data)
}

function horaDoIso(dataIso: string): string {
  const data = new Date(dataIso)
  return `${String(data.getHours()).padStart(2, '0')}:${String(data.getMinutes()).padStart(2, '0')}`
}

function periodoDoItem(item: HorarioDaGrade): string {
  if (item.tipo === 'bloqueado' && item.bloqueio && !item.bloqueio.horaInicio && !item.bloqueio.horaFim) {
    return 'Dia inteiro'
  }
  return `${horaDoMinuto(item.inicio)}–${horaDoMinuto(item.fim)}`
}

function rotuloDoItem(item: HorarioDaGrade): string {
  if (item.tipo === 'livre') return 'Livre'
  if (item.tipo === 'bloqueado') {
    return item.bloqueio?.motivo ? `Bloqueado (${item.bloqueio.motivo})` : 'Bloqueado'
  }
  return `${item.agendamento?.cliente ?? 'Cliente'} • ${item.agendamento?.servico ?? 'Serviço'}`
}

function rotuloAcessivelDoItem(item: HorarioDaGrade): string {
  const periodo = `${horaDoMinuto(item.inicio)} a ${horaDoMinuto(item.fim)}`
  if (item.tipo === 'livre') return `${periodo}: Livre, bloquear horário`
  if (item.tipo === 'bloqueado') {
    const motivo = item.bloqueio?.motivo ? `, ${item.bloqueio.motivo}` : ''
    return `${periodo}: Bloqueado${motivo}, ver detalhes`
  }
  return `${periodo}: ${item.agendamento?.cliente}, ${item.agendamento?.servico}, ver detalhes`
}

function bloqueioComoHorario(bloqueio: AgendaDoDia['bloqueios'][number]): HorarioDaGrade {
  return {
    inicio: bloqueio.horaInicio ? minutosDoDia(bloqueio.horaInicio) : 0,
    fim: bloqueio.horaFim ? minutosDoDia(bloqueio.horaFim) : 1440,
    tipo: 'bloqueado',
    bloqueio,
  }
}

function avisoNaoCompareceu(temFidelidade: boolean): string {
  return [
    'Esta marcação é definitiva e não pode ser desfeita.',
    ...(temFidelidade ? ['O cliente não vai receber os pontos de fidelidade deste atendimento.'] : []),
    'A avaliação do cliente para este atendimento, se houver, será apagada.',
  ].join(' ')
}

export function AgendaProfissional() {
  const styles = useEstilos()
  const cores = useCores()
  const [dia, setDia] = useState(() => dataDeHoje())
  const [estado, setEstado] = useState<EstadoAgenda>({ status: 'carregando' })
  const [atualizando, setAtualizando] = useState(false)
  const [agora, setAgora] = useState(() => new Date())
  const [mensagem, setMensagem] = useState<Mensagem | null>(null)
  const [selecionado, setSelecionado] = useState<HorarioDaGrade | null>(null)
  const [motivo, setMotivo] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erroOperacao, setErroOperacao] = useState<string>()
  const [acaoPendente, setAcaoPendente] = useState<AcaoPendente | null>(null)
  const [confirmandoAcao, setConfirmandoAcao] = useState(false)
  const [executandoAcao, setExecutandoAcao] = useState(false)
  const [erroAcao, setErroAcao] = useState<string>()
  const ultimaCarga = useRef(0)
  const operacaoEmAndamento = useRef(false)
  const acaoEmAndamento = useRef(false)

  const hoje = dataDeHoje()
  const dias = useMemo(() => diasDaSemana(dia), [dia])
  const horarios = useMemo(
    () => (estado.status === 'pronto' ? montarGrade(estado.agenda) : []),
    [estado],
  )

  const carregar = useCallback(async (alvo: string) => {
    const carga = ++ultimaCarga.current
    const atual = () => carga === ultimaCarga.current

    try {
      const agenda = await consultarMinhaAgenda(alvo)
      if (!atual()) return
      setAgora(new Date())
      setEstado({ status: 'pronto', agenda, falhouRecarga: false })
    } catch (erro) {
      if (!atual()) return
      const texto = mensagemDeErroDaAgenda(erro)
      setEstado((anterior) =>
        anterior.status === 'pronto' ? { ...anterior, falhouRecarga: true } : { status: 'erro', mensagem: texto },
      )
    } finally {
      if (atual()) setAtualizando(false)
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      void carregar(dia)
      return () => {
        ultimaCarga.current++
        setMensagem(null)
        setSelecionado(null)
        setConfirmandoAcao(false)
        setAcaoPendente(null)
      }
    }, [carregar, dia]),
  )

  function atualizar() {
    setMensagem(null)
    setAtualizando(true)
    void carregar(dia)
  }

  function tentarNovamente() {
    setEstado({ status: 'carregando' })
    void carregar(dia)
  }

  function escolherDia(novo: string) {
    if (novo === dia) return
    ultimaCarga.current++
    setDia(novo)
    setEstado({ status: 'carregando' })
    setMensagem(null)
    setErroOperacao(undefined)
    setSelecionado(null)
    setConfirmandoAcao(false)
    setAcaoPendente(null)
  }

  function navegarSemana(deslocamento: number) {
    const destino = new Date(dias[0])
    destino.setDate(destino.getDate() + deslocamento * 7)
    escolherDia(formatarParaISO(destino))
  }

  function abrirDetalhe(horario: HorarioDaGrade) {
    setAgora(new Date())
    setErroOperacao(undefined)
    setMotivo('')
    setSelecionado(horario)
  }

  const fecharDetalhe = useCallback(() => {
    if (salvando) return
    setSelecionado(null)
    setMotivo('')
    setErroOperacao(undefined)
  }, [salvando])

  async function confirmarBloqueio() {
    if (!selecionado || selecionado.tipo !== 'livre' || operacaoEmAndamento.current) return
    operacaoEmAndamento.current = true
    setSalvando(true)
    setErroOperacao(undefined)
    try {
      const motivoLimpo = motivo.trim()
      await criarBloqueio({
        data: dia,
        horaInicio: horaDoMinuto(selecionado.inicio),
        horaFim: horaDoMinuto(selecionado.fim),
        ...(motivoLimpo ? { motivo: motivoLimpo } : {}),
      })
      setSelecionado(null)
      setMotivo('')
      setMensagem({ variante: 'sucesso', texto: SUCESSO_BLOQUEIO })
      void carregar(dia)
    } catch (falha) {
      setErroOperacao(mensagemDeErroDeBloqueio(falha, ERRO_SALVAR))
    } finally {
      operacaoEmAndamento.current = false
      setSalvando(false)
    }
  }

  async function removerBloqueioSelecionado() {
    if (!selecionado?.bloqueio || operacaoEmAndamento.current) return
    operacaoEmAndamento.current = true
    setSalvando(true)
    setErroOperacao(undefined)
    try {
      await removerBloqueio(selecionado.bloqueio.id)
      setSelecionado(null)
      setMensagem({ variante: 'sucesso', texto: SUCESSO_REMOVER })
      void carregar(dia)
    } catch (falha) {
      setErroOperacao(mensagemDeErroDeBloqueio(falha, ERRO_REMOVER))
    } finally {
      operacaoEmAndamento.current = false
      setSalvando(false)
    }
  }

  function escolherAcao(acao: AcaoAtendimento, agendamento: AgendamentoDaAgenda) {
    setSelecionado(null)
    setErroAcao(undefined)
    setAcaoPendente({ acao, agendamento })
    setConfirmandoAcao(true)
  }

  const fecharAcao = useCallback(() => {
    if (executandoAcao) return
    setConfirmandoAcao(false)
    setErroAcao(undefined)
  }, [executandoAcao])

  async function confirmarAcao() {
    if (!acaoPendente || acaoEmAndamento.current) return
    acaoEmAndamento.current = true
    setExecutandoAcao(true)
    setErroAcao(undefined)
    try {
      if (acaoPendente.acao === 'cancelar') {
        await cancelarAgendamento(acaoPendente.agendamento.id)
        setMensagem({ variante: 'sucesso', texto: SUCESSO_CANCELAMENTO })
      } else {
        await marcarNaoCompareceu(acaoPendente.agendamento.id)
        setMensagem({ variante: 'sucesso', texto: SUCESSO_NAO_COMPARECEU })
      }
      setConfirmandoAcao(false)
      setAcaoPendente(null)
      void carregar(dia)
    } catch (falha) {
      setErroAcao(
        falha instanceof AgendamentoError ? falha.message : 'Ocorreu um erro inesperado. Tente novamente.',
      )
    } finally {
      acaoEmAndamento.current = false
      setExecutandoAcao(false)
    }
  }

  const puxarParaAtualizar = (
    <RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />
  )

  const agenda = estado.status === 'pronto' ? estado.agenda : null
  const ehCancelamento = acaoPendente?.acao === 'cancelar'
  const tituloDetalhe =
    selecionado?.tipo === 'livre'
      ? 'Bloquear horário'
      : selecionado?.tipo === 'bloqueado'
        ? 'Horário bloqueado'
        : 'Atendimento agendado'

  return (
    <View style={styles.pagina}>
      <ScrollView
        testID="tela-agenda"
        style={styles.rolagem}
        contentContainerStyle={styles.conteudo}
        refreshControl={puxarParaAtualizar}
      >
        <View style={styles.cabecalho}>
          <View style={styles.cabecalhoTextos}>
            <Text accessibilityRole="header" style={styles.tituloDia}>
              {dia === hoje ? 'Hoje' : formatarData(dia)}
            </Text>
            <Text style={styles.subtituloDia}>{capitalizar(dataPorExtenso(new Date(`${dia}T12:00:00`)))}</Text>
          </View>
          {dia !== hoje && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ir para hoje"
              onPress={() => escolherDia(hoje)}
              style={({ pressed }) => [styles.botaoHoje, pressed && styles.botaoHojePressionado]}
            >
              <Text style={styles.textoHoje}>Ir para hoje</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.navegacaoMes}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Semana anterior"
            onPress={() => navegarSemana(-1)}
            style={styles.botaoSeta}
          >
            <Icone nome="seta-esquerda" tamanho={22} cor={cores.texto} />
          </Pressable>
          <Text style={styles.tituloMes}>{nomeMes(dias[0])}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próxima semana"
            onPress={() => navegarSemana(1)}
            style={styles.botaoSeta}
          >
            <Icone nome="seta-direita" tamanho={22} cor={cores.texto} />
          </Pressable>
        </View>

        <View style={styles.dias} accessibilityLabel="Dias da semana">
          {dias.map((data) => {
            const valor = formatarParaISO(data)
            const ativo = valor === dia
            return (
              <Pressable
                key={valor}
                accessibilityRole="button"
                accessibilityLabel={`${DIAS_CURTOS[data.getDay()]}, ${data.getDate()}${ativo ? ', selecionado' : ''}${valor === hoje ? ', hoje' : ''}`}
                accessibilityState={{ selected: ativo }}
                onPress={() => escolherDia(valor)}
                style={[styles.dia, ativo && styles.diaAtivo]}
              >
                <Text style={[styles.diaNome, ativo && styles.textoSelecionado]}>
                  {DIAS_CURTOS[data.getDay()]}
                </Text>
                <Text style={[styles.diaNumero, ativo && styles.textoSelecionado]}>{data.getDate()}</Text>
              </Pressable>
            )
          })}
        </View>

        {estado.status === 'carregando' && (
          <View style={styles.carregando}>
            <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando agenda" />
          </View>
        )}

        {estado.status === 'erro' && (
          <View style={styles.erroCarga}>
            <Alerta variante="erro">{estado.mensagem}</Alerta>
            <Botao variante="secundario" larguraTotal onPress={tentarNovamente}>
              Tentar novamente
            </Botao>
          </View>
        )}

        {estado.status === 'pronto' && (
          <>
            {estado.falhouRecarga && <Alerta variante="erro">{ERRO_RECARGA}</Alerta>}
            {mensagem && <Alerta variante={mensagem.variante}>{mensagem.texto}</Alerta>}

            {horarios.length > 0 ? (
              <View style={styles.grade} testID="grade-agenda">
                {horarios.map((item) => (
                  <View key={`${item.inicio}-${item.fim}`} style={styles.linha}>
                    <Text style={styles.horario}>{horaDoMinuto(item.inicio)}</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={rotuloAcessivelDoItem(item)}
                      onPress={() => abrirDetalhe(item)}
                      style={({ pressed }) => [
                        styles.bloco,
                        styles[item.tipo],
                        { minHeight: Math.max(56, Math.min(160, (item.fim - item.inicio) * 1.2)) },
                        pressed && styles.blocoPressionado,
                      ]}
                    >
                      <Text style={[styles.blocoTitulo, item.tipo === 'agendado' && styles.blocoTituloAgendado]}>
                        {rotuloDoItem(item)}
                      </Text>
                      <Text style={styles.blocoSubtitulo}>
                        {horaDoMinuto(item.inicio)}–{horaDoMinuto(item.fim)}
                        {item.tipo === 'livre' ? ' · Toque para bloquear' : ''}
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <>
                <EstadoVazio
                  icone="calendario-bloqueado"
                  titulo="Sem horários de atendimento neste dia."
                  descricao={
                    estado.agenda.bloqueios.length > 0
                      ? 'Há bloqueios registrados abaixo.'
                      : 'Seus horários de atendimento ainda não foram configurados para este dia da semana.'
                  }
                />

                {estado.agenda.bloqueios.length > 0 && (
                  <View style={styles.bloqueiosDoDia} testID="lista-bloqueios-do-dia">
                    <Text accessibilityRole="header" style={styles.tituloSecao}>
                      Bloqueios do dia
                    </Text>
                    {estado.agenda.bloqueios.map((bloqueio) => {
                      const periodo = bloqueio.horaInicio && bloqueio.horaFim
                        ? `${horaDoMinuto(minutosDoDia(bloqueio.horaInicio))}–${horaDoMinuto(minutosDoDia(bloqueio.horaFim))}`
                        : 'Dia inteiro'
                      return (
                        <Pressable
                          key={bloqueio.id}
                          accessibilityRole="button"
                          accessibilityLabel={`${periodo}${bloqueio.motivo ? `, ${bloqueio.motivo}` : ''}, ver detalhes`}
                          onPress={() => abrirDetalhe(bloqueioComoHorario(bloqueio))}
                          style={({ pressed }) => [styles.itemBloqueio, pressed && styles.itemBloqueioPressionado]}
                        >
                          <Text style={styles.textoItemBloqueio}>
                            {periodo}
                            {bloqueio.motivo ? ` · ${bloqueio.motivo}` : ''}
                          </Text>
                          <Icone nome="seta-direita" tamanho={18} cor={cores.textoSuave} />
                        </Pressable>
                      )
                    })}
                  </View>
                )}
              </>
            )}

            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Adicionar ou gerenciar bloqueios"
              onPress={() => router.push('/profissional/bloqueios')}
              style={({ pressed }) => [styles.linkBloqueios, pressed && styles.linkPressionado]}
            >
              <Text style={styles.textoLink}>Adicionar ou gerenciar bloqueios</Text>
            </Pressable>
          </>
        )}
      </ScrollView>

      <PainelInferior visivel={!!selecionado} aoFechar={fecharDetalhe} bloqueado={salvando}>
        {selecionado && (
          <View style={styles.painel}>
            <View style={styles.painelTextos}>
              <Text accessibilityRole="header" style={styles.tituloPainel}>
                {tituloDetalhe}
              </Text>
              <Text style={styles.subtituloPainel}>
                {periodoDoItem(selecionado)} · {capitalizar(dataPorExtenso(new Date(`${dia}T12:00:00`)))}
              </Text>
            </View>

            {selecionado.tipo === 'agendado' && selecionado.agendamento && (
              <>
                <View style={styles.topoDetalhe}>
                  <Etiqueta variante={VARIANTE_STATUS[selecionado.agendamento.status]}>
                    {ROTULO_STATUS[selecionado.agendamento.status]}
                  </Etiqueta>
                </View>
                <View style={styles.dadosAtendimento}>
                  <Text style={styles.clienteDetalhe}>{selecionado.agendamento.cliente}</Text>
                  <Text style={styles.servicoDetalhe}>{selecionado.agendamento.servico}</Text>
                </View>
                <View style={styles.acoesPainel}>
                  {podeCancelar(selecionado.agendamento.status, selecionado.agendamento.horaInicio, agora) && (
                    <Botao
                      variante="perigoContorno"
                      larguraTotal
                      onPress={() => escolherAcao('cancelar', selecionado.agendamento!)}
                    >
                      Cancelar agendamento
                    </Botao>
                  )}
                  {podeMarcarNaoCompareceu(
                    selecionado.agendamento.status,
                    selecionado.agendamento.horaInicio,
                    agora,
                  ) && (
                    <Botao
                      variante="contorno"
                      larguraTotal
                      onPress={() => escolherAcao('naoCompareceu', selecionado.agendamento!)}
                    >
                      Não compareceu
                    </Botao>
                  )}
                </View>
              </>
            )}

            {selecionado.tipo === 'livre' && (
              <>
                <CampoTexto
                  rotulo="Motivo (opcional)"
                  placeholder="Ex.: almoço"
                  value={motivo}
                  onChangeText={setMotivo}
                  maxLength={255}
                />
                {erroOperacao && <Alerta variante="erro">{erroOperacao}</Alerta>}
                <Botao
                  larguraTotal
                  carregando={salvando}
                  textoCarregando="Salvando…"
                  onPress={() => void confirmarBloqueio()}
                >
                  Confirmar bloqueio
                </Botao>
              </>
            )}

            {selecionado.tipo === 'bloqueado' && (
              <>
                {selecionado.bloqueio?.motivo && (
                  <Text style={styles.motivoBloqueio}>Motivo: {selecionado.bloqueio.motivo}</Text>
                )}
                {erroOperacao && <Alerta variante="erro">{erroOperacao}</Alerta>}
                <Botao
                  variante="perigo"
                  larguraTotal
                  carregando={salvando}
                  textoCarregando="Removendo…"
                  onPress={() => void removerBloqueioSelecionado()}
                >
                  Remover bloqueio
                </Botao>
              </>
            )}

            <Botao variante="secundario" larguraTotal desabilitado={salvando} onPress={fecharDetalhe}>
              Fechar
            </Botao>
          </View>
        )}
      </PainelInferior>

      <PainelConfirmacao
        visivel={confirmandoAcao}
        titulo={ehCancelamento ? 'Cancelar agendamento?' : 'Marcar como não compareceu?'}
        descricao={
          ehCancelamento
            ? 'O horário volta a ficar livre na agenda e o cliente é avisado sobre o cancelamento.'
            : 'O atendimento será registrado como falta do cliente.'
        }
        detalhes={
          acaoPendente
            ? [
                { rotulo: 'Cliente', valor: acaoPendente.agendamento.cliente },
                { rotulo: 'Serviço', valor: acaoPendente.agendamento.servico },
                { rotulo: 'Data', valor: formatarData(dia) },
                {
                  rotulo: 'Horário',
                  valor: `${horaDoIso(acaoPendente.agendamento.horaInicio)}–${horaDoIso(acaoPendente.agendamento.horaFim)}`,
                },
              ]
            : []
        }
        aviso={!ehCancelamento ? avisoNaoCompareceu(Boolean(agenda?.fidelidade)) : undefined}
        erro={erroAcao}
        rotuloConfirmar={ehCancelamento ? 'Confirmar cancelamento' : 'Confirmar não compareceu'}
        rotuloCancelar={ehCancelamento ? 'Manter agendamento' : 'Voltar'}
        varianteConfirmar="perigo"
        carregando={executandoAcao}
        textoCarregando={ehCancelamento ? 'Cancelando…' : 'Salvando…'}
        aoConfirmar={() => void confirmarAcao()}
        aoFechar={fecharAcao}
      />
    </View>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  pagina: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  rolagem: {
    flex: 1,
  },
  conteudo: {
    flexGrow: 1,
    gap: espacos.md,
    padding: espacos.md,
    paddingBottom: espacos.xl,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacos.md,
  },
  cabecalhoTextos: {
    flex: 1,
    gap: 2,
  },
  tituloDia: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.texto,
  },
  subtituloDia: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  botaoHoje: {
    paddingVertical: espacos.sm,
    paddingHorizontal: espacos.md,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  botaoHojePressionado: {
    backgroundColor: cores.neutro,
  },
  textoHoje: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
  navegacaoMes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloMes: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  botaoSeta: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dias: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: espacos.xs,
  },
  dia: {
    flex: 1,
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: espacos.sm,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
    ...sombras.leve,
  },
  diaAtivo: {
    backgroundColor: cores.marca,
    borderColor: cores.marca,
  },
  diaNome: {
    fontFamily: fontes.media,
    fontSize: 12,
    color: cores.textoSuave,
  },
  diaNumero: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  textoSelecionado: {
    color: cores.branco,
  },
  carregando: {
    alignItems: 'center',
    paddingVertical: espacos.xl,
  },
  erroCarga: {
    gap: espacos.md,
  },
  grade: {
    gap: espacos.sm,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: espacos.sm,
  },
  horario: {
    width: 48,
    paddingTop: espacos.sm,
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.pequeno,
    color: cores.texto,
  },
  bloco: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
    paddingVertical: espacos.sm,
    paddingHorizontal: espacos.md,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.padrao,
    backgroundColor: cores.superficie,
  },
  blocoPressionado: {
    borderColor: cores.realce,
  },
  livre: {
    borderStyle: 'dashed',
  },
  agendado: {
    borderColor: cores.informacao,
    backgroundColor: cores.informacaoFundo,
  },
  bloqueado: {
    borderColor: cores.neutro,
    backgroundColor: cores.neutro,
  },
  blocoTitulo: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
  },
  blocoTituloAgendado: {
    color: cores.texto,
  },
  blocoSubtitulo: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
  tituloSecao: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  bloqueiosDoDia: {
    gap: espacos.xs,
    padding: espacos.md,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
    ...sombras.leve,
  },
  itemBloqueio: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacos.sm,
    minHeight: 44,
  },
  itemBloqueioPressionado: {
    opacity: 0.6,
  },
  textoItemBloqueio: {
    flex: 1,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  linkBloqueios: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: espacos.sm,
  },
  linkPressionado: {
    opacity: 0.6,
  },
  textoLink: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.medio,
    color: cores.coralEscuro,
    textDecorationLine: 'underline',
  },
  painel: {
    gap: espacos.md,
  },
  painelTextos: {
    gap: espacos.xs,
  },
  tituloPainel: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.texto,
  },
  subtituloPainel: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
  },
  topoDetalhe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacos.sm,
  },
  dadosAtendimento: {
    gap: 2,
    padding: espacos.md,
    borderRadius: raios.cartao,
    backgroundColor: cores.informacaoFundo,
  },
  clienteDetalhe: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  servicoDetalhe: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
  acoesPainel: {
    gap: espacos.sm,
  },
  motivoBloqueio: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
}))
