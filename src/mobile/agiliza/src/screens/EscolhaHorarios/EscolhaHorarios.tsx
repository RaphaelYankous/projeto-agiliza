import { useEffect, useMemo, useRef, useState } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { Icone } from '@/components/Icone/Icone'
import {
  buscarFuncionamentoEstabelecimento,
  criarAgendamento,
  listarHorariosDisponiveis,
  type FuncionamentoEstabelecimento,
} from '@/services/agendamentosService'
import { mensagemDeErroDeHorario } from '@/services/disponibilidadesService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type ParametrosHorario = {
  estabelecimentoId?: string
  profissionalId?: string
  servicoId?: string
  servicoNome?: string
  profissionalNome?: string
  duracao?: string
}

const DIAS_DE_BUSCA = 60

function inicioDoDia(data: Date): Date {
  const resultado = new Date(data)
  resultado.setHours(0, 0, 0, 0)
  return resultado
}

function dataLocal(data: Date): string {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`
}

function inicioDaSemana(data: Date): Date {
  const resultado = inicioDoDia(data)
  resultado.setDate(resultado.getDate() - ((resultado.getDay() + 6) % 7))
  return resultado
}

function criarDias(semana: Date): Date[] {
  return Array.from({ length: 7 }, (_, indice) => {
    const data = new Date(semana)
    data.setDate(semana.getDate() + indice)
    return data
  })
}

function paraMinutos(horario: string): number {
  const [hora, minuto] = horario.slice(0, 5).split(':').map(Number)
  return hora * 60 + minuto
}

function gerarGrade(abertura: string, fechamento: string): string[] {
  const inicio = Math.ceil(paraMinutos(abertura) / 30) * 30
  const fim = paraMinutos(fechamento)
  if (!Number.isFinite(inicio) || !Number.isFinite(fim) || inicio >= fim) return []

  return Array.from({ length: Math.ceil((fim - inicio) / 30) }, (_, indice) => {
    const minutos = inicio + indice * 30
    return `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`
  }).filter((horario) => paraMinutos(horario) < fim)
}

function nomeMes(data: Date): string {
  const mes = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(data)
  return `${mes[0].toLocaleUpperCase('pt-BR')}${mes.slice(1)} ${data.getFullYear()}`
}

function dataPorExtenso(data: Date): string {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(data)
}

export function EscolhaHorarios() {
  const styles = useEstilos()
  const cores = useCores()
  const {
    estabelecimentoId = '',
    profissionalId = '',
    servicoId = '',
    servicoNome = 'Serviço selecionado',
    profissionalNome = 'Profissional selecionado',
    duracao = '',
  } = useLocalSearchParams<ParametrosHorario>()
  const [hoje] = useState(() => inicioDoDia(new Date()))
  const [diaSelecionado, setDiaSelecionado] = useState(() => dataLocal(new Date()))
  const [semana, setSemana] = useState(() => inicioDaSemana(new Date()))
  const [mes, setMes] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [funcionamento, setFuncionamento] = useState<FuncionamentoEstabelecimento | null>(null)
  const [horarios, setHorarios] = useState<string[]>([])
  const [selecionado, setSelecionado] = useState('')
  const [carregandoEstabelecimento, setCarregandoEstabelecimento] = useState(true)
  const [carregandoHorarios, setCarregandoHorarios] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erroFuncionamento, setErroFuncionamento] = useState('')
  const [erro, setErro] = useState('')
  const [erroConfirmacao, setErroConfirmacao] = useState('')
  const buscaInicial = useRef(true)
  const diaJaConsultado = useRef<string | null>(null)

  const idsValidos = Boolean(estabelecimentoId && profissionalId && servicoId)
  const erroVisivel = !idsValidos
    ? 'Escolha um estabelecimento, serviço e profissional para ver os horários.'
    : erroFuncionamento || erro
  const dias = useMemo(() => criarDias(semana), [semana])
  const slots = useMemo(
    () => (funcionamento ? gerarGrade(funcionamento.horarioAbertura, funcionamento.horarioFechamento) : []),
    [funcionamento],
  )
  const podeVoltarSemana = semana.getTime() > inicioDaSemana(hoje).getTime()
  const podeVoltarMes = mes.getFullYear() !== hoje.getFullYear() || mes.getMonth() !== hoje.getMonth()

  useEffect(() => {
    if (!idsValidos) return

    let cancelado = false
    buscarFuncionamentoEstabelecimento(estabelecimentoId)
      .then((dados) => {
        if (!cancelado) setFuncionamento(dados)
      })
      .catch(() => {
        if (!cancelado) setErroFuncionamento('Não foi possível carregar o estabelecimento. Tente novamente.')
      })
      .finally(() => {
        if (!cancelado) setCarregandoEstabelecimento(false)
      })

    return () => { cancelado = true }
  }, [estabelecimentoId, idsValidos])

  useEffect(() => {
    if (!idsValidos) return
    if (diaSelecionado === diaJaConsultado.current) {
      diaJaConsultado.current = null
      return
    }
    let cancelado = false

    async function buscarPrimeiroDiaLivre() {
      for (let deslocamento = 0; deslocamento < DIAS_DE_BUSCA; deslocamento += 1) {
        const data = new Date(hoje)
        data.setDate(hoje.getDate() + deslocamento)
        const valor = dataLocal(data)
        const disponiveis = await listarHorariosDisponiveis(profissionalId, servicoId, valor)
        if (cancelado) return
        if (disponiveis.length > 0) {
          buscaInicial.current = false
          if (valor !== diaSelecionado) {
            diaJaConsultado.current = valor
            setDiaSelecionado(valor)
            setSemana(inicioDaSemana(data))
            setMes(new Date(data.getFullYear(), data.getMonth(), 1))
          }
          setHorarios(disponiveis)
          return
        }
      }
      buscaInicial.current = false
      setErro(`Não há horários disponíveis nos próximos ${DIAS_DE_BUSCA} dias.`)
    }

    async function carregar() {
      try {
        if (buscaInicial.current) {
          await buscarPrimeiroDiaLivre()
          return
        }
        const dados = await listarHorariosDisponiveis(profissionalId, servicoId, diaSelecionado)
        if (!cancelado) setHorarios(dados)
      } catch {
        if (!cancelado) setErro('Não foi possível carregar os horários. Tente novamente.')
      } finally {
        if (!cancelado) setCarregandoHorarios(false)
      }
    }

    void carregar()
    return () => { cancelado = true }
  }, [diaSelecionado, hoje, idsValidos, profissionalId, servicoId])

  function selecionarDia(data: Date) {
    if (data < hoje) return
    const dataEscolhida = dataLocal(data)
    if (dataEscolhida === diaSelecionado) return
    buscaInicial.current = false
    setCarregandoHorarios(true)
    setErro('')
    setErroConfirmacao('')
    setSelecionado('')
    setDiaSelecionado(dataEscolhida)
    setMes(new Date(data.getFullYear(), data.getMonth(), 1))
  }

  function mudarSemana(deslocamento: number) {
    const novaSemana = new Date(semana)
    novaSemana.setDate(novaSemana.getDate() + deslocamento * 7)
    const primeiroDia = novaSemana < hoje ? hoje : novaSemana
    setSemana(novaSemana)
    setMes(new Date(novaSemana.getFullYear(), novaSemana.getMonth(), 1))
    selecionarDia(primeiroDia)
  }

  function mudarMes(deslocamento: number) {
    const novoMes = new Date(mes)
    novoMes.setMonth(novoMes.getMonth() + deslocamento)
    const primeiroDia = new Date(novoMes.getFullYear(), novoMes.getMonth(), 1)
    const selecionavel = primeiroDia < hoje ? hoje : primeiroDia
    setMes(primeiroDia)
    setSemana(inicioDaSemana(selecionavel))
    selecionarDia(selecionavel)
  }

  async function confirmar() {
    if (!selecionado || salvando || !idsValidos) return
    setSalvando(true)
    setErroConfirmacao('')
    try {
      await criarAgendamento({
        profissionalId,
        servicoId,
        dataHoraInicio: `${diaSelecionado}T${selecionado}:00`,
      })
      router.dismissTo({ pathname: '/cliente/agenda', params: { agendado: '1' } })
    } catch (falha) {
      setErroConfirmacao(mensagemDeErroDeHorario(falha, 'Não foi possível confirmar o agendamento. Tente novamente.'))
      setSelecionado('')
      try {
        setHorarios(await listarHorariosDisponiveis(profissionalId, servicoId, diaSelecionado))
      } catch {
        setHorarios([])
      }
    } finally {
      setSalvando(false)
    }
  }

  const dataSelecionada = new Date(`${diaSelecionado}T12:00:00`)

  return (
    <>
      <View style={styles.pagina}>
        <ScrollView contentContainerStyle={styles.conteudo}>
          <View style={styles.resumo}>
            <Text style={styles.servico} numberOfLines={2}>{servicoNome}{duracao ? ` · ${duracao} min` : ''}</Text>
            <Text style={styles.profissional} numberOfLines={1}>Profissional: {profissionalNome}</Text>
          </View>

          <View style={styles.navegacaoMes}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mês anterior"
              accessibilityState={{ disabled: !podeVoltarMes }}
              disabled={!podeVoltarMes}
              onPress={() => mudarMes(-1)}
              style={[styles.botaoSeta, !podeVoltarMes && styles.botaoDesabilitado]}
            >
              <Icone nome="seta-esquerda" tamanho={22} cor={cores.texto} />
            </Pressable>
            <Text accessibilityRole="header" style={styles.tituloMes}>{nomeMes(mes)}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Próximo mês" onPress={() => mudarMes(1)} style={styles.botaoSeta}>
              <Icone nome="seta-direita" tamanho={22} cor={cores.texto} />
            </Pressable>
          </View>

          <View style={styles.navegacaoDias}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Semana anterior"
              accessibilityState={{ disabled: !podeVoltarSemana }}
              disabled={!podeVoltarSemana}
              onPress={() => mudarSemana(-1)}
              style={[styles.botaoSeta, !podeVoltarSemana && styles.botaoDesabilitado]}
            >
              <Icone nome="seta-esquerda" cor={cores.texto} />
            </Pressable>
            <View style={styles.dias}>
              {dias.map((data) => {
                const valor = dataLocal(data)
                const ativo = valor === diaSelecionado
                const passado = data < hoje
                const diaNome = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(data).replace('.', '')
                return (
                  <Pressable
                    key={valor}
                    accessibilityRole="button"
                    accessibilityLabel={`${diaNome}, ${data.getDate()}${ativo ? ', selecionado' : ''}`}
                    accessibilityState={{ selected: ativo, disabled: passado }}
                    disabled={passado}
                    onPress={() => selecionarDia(data)}
                    style={[styles.dia, ativo && styles.diaSelecionado, passado && styles.diaPassado]}
                  >
                    <Text style={[styles.diaNome, ativo && styles.textoSelecionado]}>{diaNome}</Text>
                    <Text style={[styles.diaNumero, ativo && styles.textoSelecionado]}>{data.getDate()}</Text>
                  </Pressable>
                )
              })}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Próxima semana" onPress={() => mudarSemana(1)} style={styles.botaoSeta}>
              <Icone nome="seta-direita" cor={cores.texto} />
            </Pressable>
          </View>

          <View style={styles.separador} />
          <View style={styles.tituloHorarios}>
            <Text accessibilityRole="header" style={styles.subtitulo}>Horários livres</Text>
            <Text style={styles.data}>{dataPorExtenso(dataSelecionada)}</Text>
          </View>

          {!!erroVisivel && <Text accessibilityRole="alert" style={styles.erro}>{erroVisivel}</Text>}
          {!erroVisivel && !!erroConfirmacao && <Alerta variante="erro">{erroConfirmacao}</Alerta>}
          {idsValidos && (carregandoEstabelecimento || carregandoHorarios) && (
            <View style={styles.carregando}>
              <ActivityIndicator color={cores.texto} accessibilityLabel="Carregando horários" />
              <Text style={styles.textoSuave}>Carregando horários…</Text>
            </View>
          )}
          {idsValidos && !carregandoEstabelecimento && !carregandoHorarios && !erroVisivel && slots.length > 0 && (
            <View style={styles.grade}>
              {slots.map((slot) => {
                const disponivel = horarios.includes(slot)
                const ativo = selecionado === slot
                return (
                  <Pressable
                    key={slot}
                    accessibilityRole="button"
                    accessibilityLabel={disponivel ? `Horário ${slot}` : `Indisponível às ${slot}`}
                    accessibilityState={{ selected: ativo, disabled: !disponivel }}
                    disabled={!disponivel}
                    onPress={() => setSelecionado(slot)}
                    style={[styles.horario, !disponivel && styles.horarioIndisponivel, ativo && styles.horarioSelecionado]}
                  >
                    <Text style={[styles.horarioTexto, ativo && styles.textoSelecionado, !disponivel && styles.textoIndisponivel]}>
                      {disponivel ? slot : 'indisp.'}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          )}
          {idsValidos && !carregandoEstabelecimento && !carregandoHorarios && !erroVisivel && !slots.some((slot) => horarios.includes(slot)) && (
            <Text style={styles.vazio}>Não há horários disponíveis neste dia.</Text>
          )}
        </ScrollView>

        <View style={styles.rodape}>
          <Botao
            larguraTotal
            desabilitado={!selecionado || salvando || !idsValidos}
            carregando={salvando}
            textoCarregando="Confirmando…"
            onPress={() => void confirmar()}
            rotuloAcessivel={selecionado ? `Confirmar as ${selecionado}` : 'Selecione um horário'}
          >
            {selecionado ? `Confirmar as ${selecionado}` : 'Selecione um horário'}
          </Botao>
        </View>
      </View>
    </>
  )
}

const useEstilos = criarEstilos((cores) => ({
  pagina: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { gap: espacos.md, paddingHorizontal: espacos.md, paddingTop: espacos.md, paddingBottom: espacos.sm },
  resumo: { gap: espacos.xs, padding: espacos.md, borderRadius: raios.cartao, backgroundColor: cores.informacaoFundo },
  servico: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  profissional: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  navegacaoMes: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tituloMes: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.titulo, color: cores.texto, textTransform: 'capitalize' },
  botaoSeta: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  botaoDesabilitado: { opacity: 0.4 },
  navegacaoDias: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  dias: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  dia: { flex: 1, minWidth: 0, maxWidth: 38, height: 64, alignItems: 'center', justifyContent: 'center', gap: 5, borderRadius: 22, backgroundColor: cores.superficie },
  diaSelecionado: { backgroundColor: cores.marca },
  diaPassado: { opacity: 0.4 },
  diaNome: { fontFamily: fontes.media, fontSize: 11, color: cores.textoSuave, textTransform: 'capitalize' },
  diaNumero: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.texto },
  textoSelecionado: { color: cores.branco },
  separador: { height: 1, backgroundColor: cores.borda },
  tituloHorarios: { gap: espacos.xs },
  subtitulo: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.titulo, color: cores.texto },
  data: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave, textTransform: 'capitalize' },
  grade: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: espacos.sm },
  horario: { width: '31.5%', minHeight: 56, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: cores.realce, borderRadius: raios.cartao, backgroundColor: cores.superficie },
  horarioSelecionado: { borderColor: cores.marca, backgroundColor: cores.marca },
  horarioIndisponivel: { borderColor: 'transparent', backgroundColor: cores.neutro },
  horarioTexto: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  textoIndisponivel: { fontFamily: fontes.regular, color: cores.textoSuave },
  carregando: { minHeight: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: espacos.sm },
  textoSuave: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  erro: { padding: espacos.md, borderRadius: raios.padrao, backgroundColor: cores.perigoFundo, fontFamily: fontes.media, color: cores.perigo },
  vazio: { paddingVertical: espacos.lg, fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave, textAlign: 'center' },
  rodape: { gap: espacos.sm, paddingHorizontal: espacos.md, paddingTop: espacos.sm, paddingBottom: espacos.md, borderTopWidth: 1, borderTopColor: cores.borda, backgroundColor: cores.fundo },
}))
