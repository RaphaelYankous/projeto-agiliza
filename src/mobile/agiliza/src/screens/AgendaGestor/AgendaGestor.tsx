import { useFocusEffect } from 'expo-router'
import { Image } from 'expo-image'
import { useCallback, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Etiqueta } from '@/components/Etiqueta/Etiqueta'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import { useCargaDaTela } from '@/hooks/useCargaDaTela'
import { listarProfissionais } from '@/services/profissionaisService'
import {
  consultarAgendaDoProfissional,
  type AgendaDoProfissional,
  type AgendamentoDaEquipe,
} from '@/services/agendaGestorService'
import {
  AgendamentoError,
  cancelarAgendamento,
  marcarNaoCompareceu,
  podeCancelar,
  podeMarcarNaoCompareceu,
  STATUS_AGENDAMENTO,
  ROTULOS_STATUS_AGENDAMENTO,
  VARIANTES_STATUS_AGENDAMENTO,
} from '@/services/agendamentosService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { dataDeHoje, formatarData, formatarParaISO } from '@/utils/datas'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

const ERRO_EQUIPE = 'Não foi possível carregar os profissionais da equipe.'
const ERRO_AGENDA = 'Não foi possível carregar esta agenda.'

function deslocar(data: string, dias: number) {
  const destino = new Date(`${data}T12:00:00`)
  destino.setDate(destino.getDate() + dias)
  return formatarParaISO(destino)
}

function hora(valor: string) {
  return valor.includes('T') ? valor.split('T')[1].slice(0, 5) : valor.slice(0, 5)
}

function periodo(item: AgendamentoDaEquipe) {
  return `${hora(item.horaInicio)} às ${hora(item.horaFim)}`
}

function statusDo(item: AgendamentoDaEquipe) {
  return {
    texto: ROTULOS_STATUS_AGENDAMENTO[item.status],
    variante: VARIANTES_STATUS_AGENDAMENTO[item.status],
  }
}

export function AgendaGestor() {
  const styles = useEstilos()
  const cores = useCores()
  const [data, setData] = useState(dataDeHoje)
  const [selecionadoId, setSelecionadoId] = useState<string>()
  const [agenda, setAgenda] = useState<AgendaDoProfissional | null>(null)
  const [carregandoAgenda, setCarregandoAgenda] = useState(false)
  const [erroAgenda, setErroAgenda] = useState('')
  const [acaoPendente, setAcaoPendente] = useState<{
    tipo: 'cancelar' | 'naoCompareceu'
    agendamento: AgendamentoDaEquipe
  } | null>(null)
  const [cancelando, setCancelando] = useState(false)
  const [erroCancelamento, setErroCancelamento] = useState('')
  const cargaAgenda = useRef(0)
  const buscarEquipe = useCallback((estabelecimento: { id: string }) => listarProfissionais(estabelecimento.id), [])
  const equipe = useCargaDaTela(buscarEquipe, ERRO_EQUIPE)

  const selecionado = useMemo(
    () => equipe.dados?.find((item) => item.id === selecionadoId) ?? equipe.dados?.[0] ?? null,
    [equipe.dados, selecionadoId],
  )

  const carregarAgenda = useCallback(async () => {
    if (!selecionado) return
    const carga = ++cargaAgenda.current
    setCarregandoAgenda(true)
    setErroAgenda('')
    try {
      const dados = await consultarAgendaDoProfissional(selecionado.id, data)
      if (carga === cargaAgenda.current) setAgenda(dados)
    } catch {
      if (carga === cargaAgenda.current) {
        setAgenda(null)
        setErroAgenda(ERRO_AGENDA)
      }
    } finally {
      if (carga === cargaAgenda.current) setCarregandoAgenda(false)
    }
  }, [data, selecionado])

  useFocusEffect(useCallback(() => {
    void carregarAgenda()
  }, [carregarAgenda]))

  const tituloData = useMemo(() => data === dataDeHoje() ? 'Hoje' : formatarData(data), [data])

  function selecionarData(novaData: string) {
    setAgenda(null)
    setErroAgenda('')
    setData(novaData)
  }

  function abrirAcao(tipo: 'cancelar' | 'naoCompareceu', item: AgendamentoDaEquipe) {
    setErroCancelamento('')
    setAcaoPendente({ tipo, agendamento: item })
  }

  function fecharCancelamento() {
    if (!cancelando) setAcaoPendente(null)
  }

  async function confirmarCancelamento() {
    if (!acaoPendente || cancelando) return
    setCancelando(true)
    setErroCancelamento('')
    try {
      if (acaoPendente.tipo === 'cancelar') {
        await cancelarAgendamento(acaoPendente.agendamento.id)
        setAgenda((atual) => atual
          ? { ...atual, agendamentos: atual.agendamentos.filter((item) => item.id !== acaoPendente.agendamento.id) }
          : atual)
      } else {
        await marcarNaoCompareceu(acaoPendente.agendamento.id)
        setAgenda((atual) => atual
          ? {
              ...atual,
              agendamentos: atual.agendamentos.map((item) =>
                item.id === acaoPendente.agendamento.id
                  ? { ...item, status: STATUS_AGENDAMENTO.NAO_COMPARECEU }
                  : item,
              ),
            }
          : atual)
      }
      setAcaoPendente(null)
    } catch (erro) {
      setErroCancelamento(
        erro instanceof AgendamentoError
          ? erro.message
          : 'Ocorreu um erro inesperado. Tente novamente.',
      )
    } finally {
      setCancelando(false)
    }
  }

  if (equipe.carregando) {
    return <View style={styles.centro}><ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando profissionais" /></View>
  }

  if (equipe.semEstabelecimento) {
    return <View style={styles.pagina}><EstadoVazio icone="calendario" titulo="Nenhum estabelecimento vinculado" descricao="Cadastre um estabelecimento para acompanhar a agenda da equipe." /></View>
  }

  return (
    <View style={styles.pagina}>
      <ScrollView
        testID="tela-agenda-equipe"
        refreshControl={<RefreshControl refreshing={equipe.atualizando} onRefresh={equipe.atualizar} colors={[cores.coral]} tintColor={cores.coral} />}
        contentContainerStyle={styles.conteudo}
      >
        {equipe.mensagem && <Alerta variante="erro">{equipe.mensagem.texto}</Alerta>}
        <View>
          <Text style={styles.titulo}>Agenda dos profissionais</Text>
          <Text style={styles.subtitulo}>Acompanhe os atendimentos da sua equipe.</Text>
        </View>

        {equipe.dados?.length === 0 ? (
          <EstadoVazio icone="pessoa" titulo="Nenhum profissional cadastrado" descricao="Cadastre profissionais para acompanhar suas agendas aqui." />
        ) : (
          <>
            <Text style={styles.tituloSecao}>Profissionais</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.listaProfissionais}
              accessibilityLabel="Profissionais da equipe"
            >
              {equipe.dados?.map((profissional) => (
                <Pressable
                  key={profissional.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Agenda de ${profissional.nome} ${profissional.sobrenome}`}
                  accessibilityState={{ selected: profissional.id === selecionado?.id }}
                  onPress={() => { setSelecionadoId(profissional.id); setAgenda(null) }}
                  style={[styles.cartaoProfissional, profissional.id === selecionado?.id && styles.cartaoSelecionado]}
                >
                  {profissional.foto ? (
                    <Image
                      source={{ uri: profissional.foto }}
                      style={styles.avatar}
                      contentFit="cover"
                      accessible
                      accessibilityLabel={`Foto de ${profissional.nome} ${profissional.sobrenome}`}
                    />
                  ) : (
                    <View style={styles.avatar}><Text style={styles.avatarTexto}>{profissional.nome[0]}{profissional.sobrenome[0]}</Text></View>
                  )}
                  <View style={styles.dadosProfissional}>
                    <Text style={styles.nomeProfissional}>{profissional.nome} {profissional.sobrenome}</Text>
                    <Text style={styles.servicos}>{profissional.servicos.length} {profissional.servicos.length === 1 ? 'serviço oferecido' : 'serviços oferecidos'}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>

            {selecionado && (
              <View style={styles.painel}>
                <View style={styles.painelCabecalho}>
                  <View>
                    <Text style={styles.tituloSecao}>Agenda de {selecionado.nome} {selecionado.sobrenome}</Text>
                    <Text style={styles.subtitulo}>{tituloData}</Text>
                  </View>
                   {data !== dataDeHoje() && <Pressable accessibilityRole="button" onPress={() => selecionarData(dataDeHoje())} style={styles.botaoHoje}><Text style={styles.textoBotao}>Hoje</Text></Pressable>}
                 </View>
                 <View style={styles.navegacao}>
                   <Pressable accessibilityRole="button" accessibilityLabel="Dia anterior" onPress={() => selecionarData(deslocar(data, -1))} style={styles.botaoNavegacao}><Text style={styles.seta}>‹</Text></Pressable>
                   <Text style={styles.dataSelecionada}>{formatarData(data)}</Text>
                   <Pressable accessibilityRole="button" accessibilityLabel="Próximo dia" onPress={() => selecionarData(deslocar(data, 1))} style={styles.botaoNavegacao}><Text style={styles.seta}>›</Text></Pressable>
                 </View>
                {erroAgenda && <Alerta variante="erro">{erroAgenda}</Alerta>}
                {carregandoAgenda ? <ActivityIndicator color={cores.texto} accessibilityLabel="Carregando agenda" /> : agenda && agenda.agendamentos.length > 0 ? (
                  <View style={styles.listaAtendimentos}>
                    {agenda.agendamentos.map((item) => { const status = statusDo(item); return (
                      <View key={item.id} style={styles.atendimento}>
                        <View style={styles.dadosAtendimento}><Text style={styles.horario}>{periodo(item)}</Text><Text style={styles.cliente}>{item.cliente}</Text><Text style={styles.servico}>{item.servico}</Text></View>
                        <View style={styles.acoesAtendimento}>
                          <Etiqueta variante={status.variante}>{status.texto}</Etiqueta>
                          {podeCancelar(item.status, item.horaInicio) && (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Cancelar agendamento de ${item.servico} para ${item.cliente}`}
                              onPress={() => abrirAcao('cancelar', item)}
                              style={({ pressed }) => [styles.botaoCancelar, pressed && styles.botaoCancelarPressionado]}
                            >
                              <Text style={styles.textoCancelar}>Cancelar agendamento</Text>
                            </Pressable>
                          )}
                          {podeMarcarNaoCompareceu(item.status, item.horaInicio) && (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Marcar não comparecimento de ${item.servico} para ${item.cliente}`}
                              onPress={() => abrirAcao('naoCompareceu', item)}
                              style={({ pressed }) => [styles.botaoNaoCompareceu, pressed && styles.botaoNaoCompareceuPressionado]}
                            >
                              <Text style={styles.textoNaoCompareceu}>Não compareceu</Text>
                            </Pressable>
                          )}
                        </View>
                      </View>
                    ) })}
                  </View>
                ) : agenda ? <EstadoVazio icone="calendario" titulo="Nenhum atendimento neste dia" descricao="Escolha outra data para consultar a agenda." /> : null}
                 {!carregandoAgenda && agenda && agenda.bloqueios.length > 0 && <View style={styles.bloqueios}><Text style={styles.tituloSecao}>Bloqueios do dia</Text>{agenda.bloqueios.map((item) => <Text key={item.id} style={styles.textoBloqueio}>{item.horaInicio && item.horaFim ? `${hora(item.horaInicio)} às ${hora(item.horaFim)}` : 'Dia inteiro'}{item.motivo ? ` · ${item.motivo}` : ''}</Text>)}</View>}
              </View>
            )}
          </>
        )}
      </ScrollView>
      <PainelConfirmacao
        visivel={acaoPendente !== null}
        titulo={acaoPendente?.tipo === 'cancelar' ? 'Cancelar agendamento' : 'Marcar como não compareceu'}
        descricao={acaoPendente?.tipo === 'cancelar'
          ? 'O horário voltará a ficar livre na agenda e o cliente receberá um e-mail informando o cancelamento.'
          : 'Esta marcação é definitiva e não pode ser desfeita.'}
        detalhes={acaoPendente ? [
          { rotulo: 'Cliente', valor: acaoPendente.agendamento.cliente },
          { rotulo: 'Serviço', valor: acaoPendente.agendamento.servico },
          { rotulo: 'Data', valor: formatarData(data) },
          { rotulo: 'Horário', valor: periodo(acaoPendente.agendamento) },
        ] : []}
        erro={erroCancelamento}
        rotuloConfirmar={acaoPendente?.tipo === 'cancelar' ? 'Confirmar cancelamento' : 'Confirmar não compareceu'}
        rotuloCancelar={acaoPendente?.tipo === 'cancelar' ? 'Manter agendamento' : 'Voltar'}
        varianteConfirmar="perigo"
        carregando={cancelando}
        textoCarregando="Cancelando…"
        aoConfirmar={() => void confirmarCancelamento()}
        aoFechar={fecharCancelamento}
      />
    </View>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.fundo },
  pagina: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { flexGrow: 1, gap: espacos.md, padding: espacos.md, paddingBottom: espacos.xl },
  titulo: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.titulo, color: cores.texto },
  subtitulo: { marginTop: 4, fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  tituloSecao: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  listaProfissionais: { gap: espacos.sm, paddingRight: espacos.md },
  cartaoProfissional: { width: 190, alignItems: 'flex-start', gap: espacos.sm, padding: espacos.md, borderWidth: 1, borderColor: cores.linhaSuave, borderRadius: raios.cartao, backgroundColor: cores.superficie, ...sombras.leve },
  cartaoSelecionado: { borderColor: cores.realce, backgroundColor: cores.superficie },
  avatar: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: cores.marca },
  avatarTexto: { fontFamily: fontes.seminegrito, color: cores.branco },
  dadosProfissional: { gap: 3 },
  nomeProfissional: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  servicos: { fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  painel: { gap: espacos.md, padding: espacos.md, borderRadius: raios.cartao, backgroundColor: cores.superficie },
  painelCabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacos.sm },
  botaoHoje: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: raios.padrao, backgroundColor: cores.neutro },
  textoBotao: { fontFamily: fontes.seminegrito, color: cores.coralEscuro },
  navegacao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  botaoNavegacao: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: cores.borda, borderRadius: raios.padrao },
  seta: { fontSize: 30, lineHeight: 34, color: cores.texto },
  dataSelecionada: { fontFamily: fontes.seminegrito, color: cores.texto },
  listaAtendimentos: { gap: espacos.sm },
  atendimento: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacos.sm, padding: espacos.md, borderWidth: 1, borderColor: cores.borda, borderRadius: raios.padrao },
  dadosAtendimento: { flex: 1, gap: 3 },
  acoesAtendimento: { alignItems: 'flex-end', gap: espacos.xs },
  botaoCancelar: { minHeight: 36, justifyContent: 'center', paddingHorizontal: espacos.sm, borderRadius: raios.padrao },
  botaoCancelarPressionado: { backgroundColor: cores.perigoFundo },
  textoCancelar: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.pequeno, color: cores.perigo },
  botaoNaoCompareceu: { minHeight: 36, justifyContent: 'center', paddingHorizontal: espacos.sm, borderRadius: raios.padrao },
  botaoNaoCompareceuPressionado: { backgroundColor: cores.informacaoFundo },
  textoNaoCompareceu: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.pequeno, color: cores.texto },
  horario: { fontFamily: fontes.seminegrito, color: cores.coralEscuro },
  cliente: { fontFamily: fontes.seminegrito, color: cores.texto },
  servico: { fontFamily: fontes.regular, color: cores.textoSuave },
  bloqueios: { gap: espacos.sm, paddingTop: espacos.sm, borderTopWidth: 1, borderTopColor: cores.borda },
  textoBloqueio: { fontFamily: fontes.regular, color: cores.textoSuave },
}))
