import { useCallback, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { ScrollView, type RefreshControlProps, Text, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { BotaoIcone } from '@/components/BotaoIcone/BotaoIcone'
import { CampoHora } from '@/components/CampoHora/CampoHora'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import { SeletorSegmentado } from '@/components/SeletorSegmentado/SeletorSegmentado'
import { mensagemDeErroDeHorario, type Disponibilidade } from '@/services/disponibilidadesService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import {
  DIAS,
  DIAS_COM_ARTIGO,
  INICIAIS,
  descreverHorario,
  emOrdem,
  faixaDoHorario,
  horaCurta,
  validarHorario,
  type Funcionamento,
  type HorarioSemanal,
} from '@/utils/horarios'
import { criarEstilos } from '@/styles/criarEstilos'

type EditorHorariosProps = {
  horarios: Disponibilidade[]
  funcionamento?: Funcionamento
  textoVazio: string
  aoAdicionar: (horario: HorarioSemanal) => Promise<void>
  aoRemover: (id: string) => Promise<void>
  refreshControl?: ReactElement<RefreshControlProps>
  cabecalho?: ReactNode
}

type Erro = { texto: string; tentativa: number }

const OPCOES_DIAS = DIAS.map((dia, indice) => ({
  valor: String(indice),
  rotulo: INICIAIS[indice],
  rotuloAcessivel: dia,
}))

export function EditorHorarios({
  horarios,
  funcionamento,
  textoVazio,
  aoAdicionar,
  aoRemover,
  refreshControl,
  cabecalho,
}: EditorHorariosProps) {
  const styles = useEstilos()
  const [diaSemana, setDiaSemana] = useState(1)
  const [horaInicio, setHoraInicio] = useState(funcionamento ? horaCurta(funcionamento.horarioAbertura) : '08:00')
  const [horaFim, setHoraFim] = useState(funcionamento ? horaCurta(funcionamento.horarioFechamento) : '20:00')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<Erro | null>(null)
  const [paraRemover, setParaRemover] = useState<Disponibilidade | null>(null)
  const [confirmandoRemocao, setConfirmandoRemocao] = useState(false)
  const [removendo, setRemovendo] = useState(false)
  const rolagemRef = useRef<ScrollViewInstance>(null)
  const topoDoCartao = useRef(0)
  const rolagem = useRef({ y: 0, altura: 0 })
  const tentativas = useRef(0)

  function mostrarErro(texto: string) {
    tentativas.current += 1
    setErro({ texto, tentativa: tentativas.current })
  }

  function aoPosicionarAlerta(evento: LayoutChangeEvent) {
    const { y, height } = evento.nativeEvent.layout
    const topo = topoDoCartao.current + y
    const { y: visivelDe, altura } = rolagem.current
    if (topo < visivelDe || topo + height > visivelDe + altura) {
      rolagemRef.current?.scrollTo({ y: Math.max(topo - espacos.md, 0) })
    }
  }

  function aoRolar(evento: NativeSyntheticEvent<NativeScrollEvent>) {
    rolagem.current.y = evento.nativeEvent.contentOffset.y
  }

  async function adicionar() {
    if (salvando) return
    const horario = { diaSemana, horaInicio, horaFim }
    const invalido = validarHorario(horario, horarios, funcionamento)
    if (invalido) {
      mostrarErro(invalido)
      return
    }
    setErro(null)
    setSalvando(true)
    try {
      await aoAdicionar(horario)
    } catch (falha) {
      mostrarErro(mensagemDeErroDeHorario(falha, 'Não foi possível adicionar o horário.'))
    } finally {
      setSalvando(false)
    }
  }

  function pedirRemocao(horario: Disponibilidade) {
    setParaRemover(horario)
    setConfirmandoRemocao(true)
  }

  const fecharRemocao = useCallback(() => setConfirmandoRemocao(false), [])

  async function confirmarRemocao() {
    if (!paraRemover) return
    setErro(null)
    setRemovendo(true)
    try {
      await aoRemover(paraRemover.id)
    } catch (falha) {
      mostrarErro(mensagemDeErroDeHorario(falha, 'Não foi possível remover o horário.'))
    } finally {
      setRemovendo(false)
      setConfirmandoRemocao(false)
    }
  }

  return (
    <>
      <ScrollView
        ref={rolagemRef}
        testID="editor-horarios"
        style={styles.pagina}
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        refreshControl={refreshControl}
        onScroll={aoRolar}
        scrollEventThrottle={100}
        onLayout={(evento) => {
          rolagem.current.altura = evento.nativeEvent.layout.height
        }}
      >
        {cabecalho}
        <Text style={styles.apoio}>
          Esses horários serão usados para calcular os horários disponíveis para agendamento.
        </Text>

        <View
          testID="cartao-adicionar-horario"
          style={styles.cartao}
          onLayout={(evento) => {
            topoDoCartao.current = evento.nativeEvent.layout.y
          }}
        >
          <Text accessibilityRole="header" style={styles.tituloCartao}>
            Adicionar horário semanal
          </Text>
          {funcionamento && (
            <Text style={styles.funcionamento}>
              Funcionamento do estabelecimento:{' '}
              {faixaDoHorario({
                horaInicio: funcionamento.horarioAbertura,
                horaFim: funcionamento.horarioFechamento,
              })}
            </Text>
          )}
          <View style={styles.grupo}>
            <Text style={styles.rotulo}>Dia da semana</Text>
            <SeletorSegmentado
              rotulo="Dia da semana"
              formato="quadrado"
              opcoes={OPCOES_DIAS}
              valor={String(diaSemana)}
              aoAlterar={(valor) => setDiaSemana(Number(valor))}
            />
          </View>
          <View style={styles.horas}>
            <CampoHora rotulo="Início" valor={horaInicio} aoAlterar={setHoraInicio} />
            <CampoHora rotulo="Fim" valor={horaFim} aoAlterar={setHoraFim} />
          </View>
          {erro && (
            <View key={erro.tentativa} testID="alerta-horario" onLayout={aoPosicionarAlerta}>
              <Alerta variante="erro">{erro.texto}</Alerta>
            </View>
          )}
          <Botao
            icone="mais"
            larguraTotal
            carregando={salvando}
            textoCarregando="Adicionando…"
            onPress={() => void adicionar()}
          >
            Adicionar horário
          </Botao>
        </View>

        <Text accessibilityRole="header" style={styles.tituloSecao}>
          Horários cadastrados
        </Text>
        {horarios.length === 0 ? (
          <Alerta variante="informacao">{textoVazio}</Alerta>
        ) : (
          <View style={styles.lista} testID="lista-horarios">
            {emOrdem(horarios).map((horario, indice) => (
              <View key={horario.id} style={[styles.item, indice > 0 && styles.itemSeparado]}>
                <View style={styles.textosItem}>
                  <Text style={styles.dia}>{DIAS[horario.diaSemana]}</Text>
                  <Text style={styles.faixa}>{faixaDoHorario(horario)}</Text>
                </View>
                <BotaoIcone
                  icone="lixeira"
                  variante="perigo"
                  rotulo={`Remover horário de ${descreverHorario(horario)}`}
                  onPress={() => pedirRemocao(horario)}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <PainelConfirmacao
        visivel={confirmandoRemocao}
        titulo="Remover horário?"
        descricao={
          paraRemover
            ? `Deseja remover o horário ${DIAS_COM_ARTIGO[paraRemover.diaSemana]}, das ${horaCurta(paraRemover.horaInicio)} às ${horaCurta(paraRemover.horaFim)}?`
            : ''
        }
        detalhes={
          paraRemover
            ? [
                { rotulo: 'Dia da semana', valor: DIAS[paraRemover.diaSemana] },
                { rotulo: 'Horário', valor: faixaDoHorario(paraRemover) },
              ]
            : []
        }
        rotuloConfirmar="Remover"
        varianteConfirmar="perigo"
        carregando={removendo}
        textoCarregando="Removendo…"
        aoConfirmar={() => void confirmarRemocao()}
        aoFechar={fecharRemocao}
      />
    </>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  pagina: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  conteudo: {
    flexGrow: 1,
    gap: espacos.md,
    padding: espacos.md,
  },
  apoio: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  cartao: {
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  tituloCartao: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  funcionamento: {
    marginTop: -espacos.sm,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
  grupo: {
    gap: 6,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
  horas: {
    flexDirection: 'row',
    gap: espacos.md,
  },
  tituloSecao: {
    marginTop: espacos.sm,
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  lista: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    paddingVertical: 12,
    paddingHorizontal: espacos.md,
  },
  itemSeparado: {
    borderTopWidth: 1,
    borderTopColor: cores.neutro,
  },
  textosItem: {
    flex: 1,
    gap: 2,
  },
  dia: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  faixa: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
}))
