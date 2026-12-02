import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from 'react-native'
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { BotaoIcone } from '@/components/BotaoIcone/BotaoIcone'
import { CampoData } from '@/components/CampoData/CampoData'
import { CampoHora } from '@/components/CampoHora/CampoHora'
import { CampoInterruptor } from '@/components/CampoInterruptor/CampoInterruptor'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import {
  criarBloqueio,
  listarBloqueios,
  mensagemDeErroDeBloqueio,
  removerBloqueio,
  type Bloqueio,
} from '@/services/bloqueiosService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { dataDeHoje, formatarData, formatarDataCurta } from '@/utils/datas'
import { horaCurta, minutosDoDia } from '@/utils/horarios'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoBloqueios =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'pronto'; bloqueios: Bloqueio[]; falhouRecarga: boolean }

type Mensagem = { variante: 'erro' | 'sucesso'; texto: string }

const ERRO_CARGA = 'Não foi possível carregar os bloqueios.'
const ERRO_SALVAR = 'Não foi possível salvar o bloqueio.'
const ERRO_REMOVER = 'Não foi possível remover o bloqueio.'
const SUCESSO_CRIACAO = 'Bloqueio registrado. Ele também aparece na agenda do dia.'
const SUCESSO_REMOCAO = 'Bloqueio removido.'
const ALTURA_RODAPE = 80

function periodoDo(bloqueio: Bloqueio): string {
  return bloqueio.horaInicio && bloqueio.horaFim
    ? `${horaCurta(bloqueio.horaInicio)} às ${horaCurta(bloqueio.horaFim)}`
    : 'Dia inteiro'
}

function emOrdem(bloqueios: Bloqueio[]): Bloqueio[] {
  return [...bloqueios].sort(
    (a, b) =>
      b.data.localeCompare(a.data) ||
      (a.horaInicio ?? '00:00').localeCompare(b.horaInicio ?? '00:00'),
  )
}

function descrever(bloqueio: Bloqueio): string {
  const motivo = bloqueio.motivo ? ` · ${bloqueio.motivo}` : ''
  return `${formatarDataCurta(bloqueio.data)} · ${periodoDo(bloqueio)}${motivo}`
}

export function Bloqueios() {
  const styles = useEstilos()
  const cores = useCores()
  const { bottom } = useSafeAreaInsets()
  const [estado, setEstado] = useState<EstadoBloqueios>({ status: 'carregando' })
  const [atualizando, setAtualizando] = useState(false)
  const [data, setData] = useState(() => dataDeHoje())
  const [diaInteiro, setDiaInteiro] = useState(false)
  const [horaInicio, setHoraInicio] = useState('09:00')
  const [horaFim, setHoraFim] = useState('10:00')
  const [motivo, setMotivo] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState<Mensagem | null>(null)
  const [paraRemover, setParaRemover] = useState<Bloqueio | null>(null)
  const [confirmandoRemocao, setConfirmandoRemocao] = useState(false)
  const [removendo, setRemovendo] = useState(false)
  const ultimaCarga = useRef(0)
  const remocaoEmAndamento = useRef(false)

  const carregar = useCallback(async () => {
    const carga = ++ultimaCarga.current
    const atual = () => carga === ultimaCarga.current
    try {
      const bloqueios = await listarBloqueios()
      if (atual()) setEstado({ status: 'pronto', bloqueios: emOrdem(bloqueios), falhouRecarga: false })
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

  function mudarBloqueios(mudar: (bloqueios: Bloqueio[]) => Bloqueio[]) {
    setEstado((atual) =>
      atual.status === 'pronto' ? { ...atual, bloqueios: mudar(atual.bloqueios) } : atual,
    )
  }

  async function salvar() {
    if (salvando) return
    setMensagem(null)
    if (!diaInteiro && minutosDoDia(horaFim) <= minutosDoDia(horaInicio)) {
      setMensagem({ variante: 'erro', texto: 'O horário final precisa ser posterior ao inicial.' })
      return
    }
    const motivoLimpo = motivo.trim()
    const dados = {
      data,
      ...(diaInteiro ? {} : { horaInicio, horaFim }),
      ...(motivoLimpo ? { motivo: motivoLimpo } : {}),
    }
    setSalvando(true)
    try {
      const salvo = await criarBloqueio(dados)
      mudarBloqueios((bloqueios) => emOrdem([...bloqueios, salvo]))
      setMotivo('')
      setMensagem({ variante: 'sucesso', texto: SUCESSO_CRIACAO })
    } catch (falha) {
      setMensagem({ variante: 'erro', texto: mensagemDeErroDeBloqueio(falha, ERRO_SALVAR) })
    } finally {
      setSalvando(false)
    }
  }

  function pedirRemocao(bloqueio: Bloqueio) {
    setParaRemover(bloqueio)
    setConfirmandoRemocao(true)
  }

  const fecharRemocao = useCallback(() => setConfirmandoRemocao(false), [])

  async function confirmarRemocao() {
    if (!paraRemover || removendo || remocaoEmAndamento.current) return
    remocaoEmAndamento.current = true
    setMensagem(null)
    setRemovendo(true)
    try {
      await removerBloqueio(paraRemover.id)
      mudarBloqueios((bloqueios) => bloqueios.filter((item) => item.id !== paraRemover.id))
      setMensagem({ variante: 'sucesso', texto: SUCESSO_REMOCAO })
    } catch (falha) {
      setMensagem({ variante: 'erro', texto: mensagemDeErroDeBloqueio(falha, ERRO_REMOVER) })
    } finally {
      remocaoEmAndamento.current = false
      setRemovendo(false)
      setConfirmandoRemocao(false)
    }
  }

  const puxarParaAtualizar = (
    <RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />
  )

  if (estado.status === 'carregando') {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando bloqueios" />
      </View>
    )
  }

  if (estado.status === 'erro') {
    return (
      <ScrollView
        testID="erro-bloqueios"
        style={styles.pagina}
        contentContainerStyle={styles.conteudoErro}
        refreshControl={puxarParaAtualizar}
      >
        <Alerta variante="erro">{ERRO_CARGA}</Alerta>
      </ScrollView>
    )
  }

  return (
    <View style={styles.pagina}>
      <KeyboardAwareScrollView
        testID="tela-bloqueios"
        contentContainerStyle={[styles.conteudo, { paddingBottom: ALTURA_RODAPE + bottom + espacos.md }]}
        bottomOffset={ALTURA_RODAPE + espacos.md}
        keyboardShouldPersistTaps="handled"
        refreshControl={puxarParaAtualizar}
      >
        {estado.falhouRecarga && <Alerta variante="erro">{ERRO_CARGA}</Alerta>}

        <Text accessibilityRole="header" style={styles.tituloSecao}>
          Novo bloqueio / folga
        </Text>

        <CampoData rotulo="Data" valor={data} aoAlterar={setData} />

        {!diaInteiro && (
          <View style={styles.horas}>
            <CampoHora rotulo="De" valor={horaInicio} aoAlterar={setHoraInicio} />
            <CampoHora rotulo="Até" valor={horaFim} aoAlterar={setHoraFim} />
          </View>
        )}

        <CampoInterruptor rotulo="Dia inteiro" valor={diaInteiro} aoAlterar={setDiaInteiro} />

        <CampoTexto
          rotulo="Motivo"
          placeholder="Ex.: férias, imprevisto…"
          value={motivo}
          onChangeText={setMotivo}
          maxLength={255}
        />

        {mensagem && (
          <View testID="alerta-bloqueio">
            <Alerta variante={mensagem.variante}>{mensagem.texto}</Alerta>
          </View>
        )}

        <Text accessibilityRole="header" style={[styles.tituloSecao, styles.tituloLista]}>
          Bloqueios já registrados
        </Text>

        {estado.bloqueios.length === 0 ? (
          <EstadoVazio
            icone="calendario-bloqueado"
            titulo="Nenhum bloqueio registrado."
            descricao="Registre folgas e imprevistos para os clientes não agendarem nesses horários."
          />
        ) : (
          <View style={styles.lista} testID="lista-bloqueios">
            {estado.bloqueios.map((bloqueio, indice) => (
              <View key={bloqueio.id} style={[styles.item, indice > 0 && styles.itemSeparado]}>
                <Text style={styles.textoItem}>{descrever(bloqueio)}</Text>
                <BotaoIcone
                  icone="lixeira"
                  variante="perigo"
                  rotulo={`Remover bloqueio de ${formatarData(bloqueio.data)}, ${periodoDo(bloqueio)}`}
                  onPress={() => pedirRemocao(bloqueio)}
                />
              </View>
            ))}
          </View>
        )}
      </KeyboardAwareScrollView>

      <KeyboardStickyView
        testID="rodape-bloqueios"
        offset={{ opened: bottom }}
        style={[styles.rodape, { paddingBottom: espacos.md + bottom }]}
      >
        <Botao
          larguraTotal
          carregando={salvando}
          textoCarregando="Salvando…"
          onPress={() => void salvar()}
        >
          Salvar bloqueio
        </Botao>
      </KeyboardStickyView>

      <PainelConfirmacao
        visivel={confirmandoRemocao}
        titulo="Remover bloqueio?"
        descricao="O horário voltará a ficar disponível para agendamento."
        detalhes={
          paraRemover
            ? [
                { rotulo: 'Data', valor: formatarData(paraRemover.data) },
                { rotulo: 'Horário', valor: periodoDo(paraRemover) },
                ...(paraRemover.motivo ? [{ rotulo: 'Motivo', valor: paraRemover.motivo }] : []),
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
    </View>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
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
    gap: espacos.md,
    padding: espacos.md,
  },
  conteudoErro: {
    flexGrow: 1,
    padding: espacos.md,
  },
  tituloSecao: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  tituloLista: {
    marginTop: espacos.sm,
  },
  horas: {
    flexDirection: 'row',
    gap: espacos.md,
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
  textoItem: {
    flex: 1,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  rodape: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: espacos.md,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
}))
