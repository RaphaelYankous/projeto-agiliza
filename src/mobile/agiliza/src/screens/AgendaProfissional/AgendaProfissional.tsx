import { useFocusEffect } from 'expo-router'
import { useCallback, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Etiqueta } from '@/components/Etiqueta/Etiqueta'
import {
  consultarMinhaAgenda,
  mensagemDeErroDaAgenda,
  type AgendaDoDia,
  type AgendamentoDaAgenda,
} from '@/services/agendaProfissionalService'
import { STATUS_AGENDAMENTO } from '@/services/agendamentosService'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { dataDeHoje, formatarData, formatarParaISO } from '@/utils/datas'

type Estado = { status: 'carregando' } | { status: 'erro'; mensagem: string } | { status: 'pronto'; agenda: AgendaDoDia }

function deslocar(data: string, dias: number) {
  const destino = new Date(`${data}T12:00:00`)
  destino.setDate(destino.getDate() + dias)
  return formatarParaISO(destino)
}

function hora(valor: string) {
  return valor.slice(0, 5)
}

function periodo(agendamento: AgendamentoDaAgenda) {
  return `${hora(agendamento.horaInicio)} às ${hora(agendamento.horaFim)}`
}

function rotuloStatus(status: AgendamentoDaAgenda['status']) {
  if (status === STATUS_AGENDAMENTO.CONCLUIDO) return { texto: 'Concluído', variante: 'sucesso' as const }
  if (status === STATUS_AGENDAMENTO.CANCELADO) return { texto: 'Cancelado', variante: 'perigo' as const }
  if (status === STATUS_AGENDAMENTO.NAO_COMPARECEU) return { texto: 'Não compareceu', variante: 'neutro' as const }
  return { texto: 'Pendente', variante: 'destaque' as const }
}

export function AgendaProfissional() {
  const [data, setData] = useState(dataDeHoje)
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' })
  const [atualizando, setAtualizando] = useState(false)
  const cargaAtual = useRef(0)

  const carregar = useCallback(async () => {
    const carga = ++cargaAtual.current
    try {
      const agenda = await consultarMinhaAgenda(data)
      if (carga === cargaAtual.current) setEstado({ status: 'pronto', agenda })
    } catch (erro) {
      if (carga === cargaAtual.current) setEstado({ status: 'erro', mensagem: mensagemDeErroDaAgenda(erro) })
    } finally {
      if (carga === cargaAtual.current) setAtualizando(false)
    }
  }, [data])

  useFocusEffect(useCallback(() => {
    void carregar()
  }, [carregar]))

  const tituloData = useMemo(() => data === dataDeHoje() ? 'Hoje' : formatarData(data), [data])
  const voltarHoje = () => setData(dataDeHoje())
  const agenda = estado.status === 'pronto' ? estado.agenda : null
  const agendamentos = agenda?.agendamentos ?? []

  if (estado.status === 'carregando') {
    return <View style={styles.centro}><ActivityIndicator size="large" color={cores.navy} accessibilityLabel="Carregando agenda" /></View>
  }

  if (estado.status === 'erro') {
    return (
      <ScrollView style={styles.pagina} contentContainerStyle={styles.conteudoErro}>
        <Alerta variante="erro">{estado.mensagem}</Alerta>
        <Pressable accessibilityRole="button" onPress={() => { setEstado({ status: 'carregando' }); void carregar() }} style={styles.botaoHoje}>
          <Text style={styles.textoBotao}>Tentar novamente</Text>
        </Pressable>
      </ScrollView>
    )
  }

  return (
    <View style={styles.pagina}>
      <ScrollView
        testID="tela-minha-agenda"
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={() => { setAtualizando(true); void carregar() }} colors={[cores.coral]} />}
        contentContainerStyle={styles.conteudo}
      >
        <View style={styles.cabecalho}>
          <View>
            <Text style={styles.titulo}>Minha agenda</Text>
            <Text style={styles.subtitulo}>{tituloData}</Text>
          </View>
          {data !== dataDeHoje() && <Pressable accessibilityRole="button" accessibilityLabel="Voltar para hoje" onPress={voltarHoje} style={styles.botaoHoje}><Text style={styles.textoBotao}>Hoje</Text></Pressable>}
        </View>

        <View style={styles.navegacao}>
          <Pressable accessibilityRole="button" accessibilityLabel="Dia anterior" onPress={() => setData((atual) => deslocar(atual, -1))} style={styles.botaoNavegacao}><Text style={styles.seta}>‹</Text></Pressable>
          <Text style={styles.dataSelecionada}>{formatarData(data)}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Próximo dia" onPress={() => setData((atual) => deslocar(atual, 1))} style={styles.botaoNavegacao}><Text style={styles.seta}>›</Text></Pressable>
        </View>

        {agenda && agendamentos.length > 0 ? (
          <View style={styles.lista}>
            {agendamentos.map((item) => {
              const status = rotuloStatus(item.status)
              return (
                <View key={item.id} style={styles.cartao}>
                  <Text style={styles.horario}>{periodo(item)}</Text>
                  <View style={styles.detalhes}>
                    <Text style={styles.cliente}>{item.cliente}</Text>
                    <Text style={styles.servico}>{item.servico}</Text>
                  </View>
                  <Etiqueta variante={status.variante}>{status.texto}</Etiqueta>
                </View>
              )
            })}
          </View>
        ) : (
          <EstadoVazio icone="calendario" titulo="Nenhum agendamento neste dia" descricao="Seus próximos atendimentos aparecerão aqui." />
        )}

        {agenda && agenda.bloqueios.length > 0 && (
          <View style={styles.bloqueios}>
            <Text style={styles.tituloSecao}>Bloqueios do dia</Text>
            {agenda.bloqueios.map((bloqueio) => (
              <Text key={bloqueio.id} style={styles.textoBloqueio}>
                {bloqueio.horaInicio && bloqueio.horaFim ? `${hora(bloqueio.horaInicio)} às ${hora(bloqueio.horaFim)}` : 'Dia inteiro'}
                {bloqueio.motivo ? ` · ${bloqueio.motivo}` : ''}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.fundo },
  pagina: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { flexGrow: 1, gap: espacos.md, padding: espacos.md, paddingBottom: espacos.xl },
  conteudoErro: { flexGrow: 1, gap: espacos.md, justifyContent: 'center', padding: espacos.md },
  cabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.titulo, color: cores.texto },
  subtitulo: { marginTop: 4, fontFamily: fontes.regular, fontSize: tamanhosFonte.normal, color: cores.textoSuave },
  botaoHoje: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: raios.padrao, backgroundColor: cores.coralClaro },
  textoBotao: { fontFamily: fontes.seminegrito, color: cores.coralEscuro },
  navegacao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  botaoNavegacao: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: cores.borda, borderRadius: raios.padrao, backgroundColor: cores.superficie },
  seta: { fontSize: 30, lineHeight: 34, color: cores.texto },
  dataSelecionada: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  lista: { gap: espacos.sm },
  cartao: { gap: espacos.sm, padding: espacos.md, borderWidth: 1, borderColor: cores.borda, borderRadius: raios.cartao, backgroundColor: cores.superficie },
  horario: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.coralEscuro },
  detalhes: { gap: 3 },
  cliente: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  servico: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  bloqueios: { gap: espacos.sm, padding: espacos.md, borderRadius: raios.cartao, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda },
  tituloSecao: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  textoBloqueio: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
})
