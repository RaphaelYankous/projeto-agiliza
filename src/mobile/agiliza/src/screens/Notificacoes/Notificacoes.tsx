import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native'
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Esqueleto } from '@/components/Esqueleto/Esqueleto'
import { Icone, type NomeIcone } from '@/components/Icone/Icone'
import { useCores } from '@/contexts/TemaContext'
import {
  listarNotificacoes,
  marcarComoLida,
  marcarTodasComoLidas,
  tempoRelativo,
  type Notificacao,
} from '@/services/novidadesService'
import { criarEstilos } from '@/styles/criarEstilos'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { haptics } from '@/utils/haptics'

const ICONE: Record<string, NomeIcone> = {
  agendamento_criado: 'calendario',
  agendamento_cancelado: 'calendario-bloqueado',
  lembrete: 'relogio',
  avaliacao_recebida: 'estrela',
  resposta_avaliacao: 'email',
}

/** Lista de notificações do usuário, com "marcar todas como lidas". */
export function Notificacoes() {
  const styles = useEstilos()
  const cores = useCores()
  const [lista, setLista] = useState<Notificacao[] | null>(null)
  const [atualizando, setAtualizando] = useState(false)

  const carregar = useCallback(async () => {
    try {
      setLista(await listarNotificacoes())
    } catch {
      setLista((atual) => atual ?? [])
    }
  }, [])

  useFocusEffect(useCallback(() => { void carregar() }, [carregar]))

  function marcar(item: Notificacao) {
    if (item.lida) return
    haptics.selecao()
    void marcarComoLida(item.id).catch(() => {})
    setLista((atual) => atual?.map((n) => (n.id === item.id ? { ...n, lida: true } : n)) ?? null)
  }

  function marcarTodas() {
    haptics.sucesso()
    void marcarTodasComoLidas().catch(() => {})
    setLista((atual) => atual?.map((n) => ({ ...n, lida: true })) ?? null)
  }

  if (!lista) return <Esqueleto variante="lista" quantidade={5} rotulo="Carregando notificações" />

  const naoLidas = lista.filter((item) => !item.lida).length

  return (
    <FlatList
      style={styles.tela}
      contentContainerStyle={styles.conteudo}
      data={lista}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl
          refreshing={atualizando}
          tintColor={cores.texto}
          onRefresh={async () => {
            setAtualizando(true)
            await carregar()
            setAtualizando(false)
          }}
        />
      }
      ListHeaderComponent={
        naoLidas > 0 ? (
          <View style={styles.cabecalho}>
            <Text style={styles.contador}>{naoLidas} não {naoLidas === 1 ? 'lida' : 'lidas'}</Text>
            <Pressable accessibilityRole="button" onPress={marcarTodas} hitSlop={8}>
              <Text style={styles.marcarTodas}>Marcar todas como lidas</Text>
            </Pressable>
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <EstadoVazio icone="sino" titulo="Nenhuma notificação" descricao="Lembretes, confirmações e respostas aparecem aqui." />
      }
      renderItem={({ item, index }) => (
        <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 40)} layout={LinearTransition}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.titulo}. ${item.mensagem}${item.lida ? '' : '. Não lida'}`}
            onPress={() => marcar(item)}
            style={({ pressed }) => [styles.item, !item.lida && styles.naoLida, pressed && styles.pressionado]}
          >
            <View style={[styles.icone, item.lida && styles.iconeLido]}>
              <Icone nome={ICONE[item.tipo] ?? 'sino'} tamanho={18} cor={item.lida ? cores.textoSuave : cores.texto} />
            </View>
            <View style={styles.textos}>
              <Text style={[styles.titulo, item.lida && styles.tituloLido]}>{item.titulo}</Text>
              <Text style={styles.mensagem}>{item.mensagem}</Text>
              <Text style={styles.quando}>{tempoRelativo(item.criadaEm)}</Text>
            </View>
            {!item.lida && <View style={styles.bolinha} />}
          </Pressable>
        </Animated.View>
      )}
    />
  )
}

const useEstilos = criarEstilos((cores) => ({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espacos.md, gap: espacos.sm, flexGrow: 1 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espacos.xs },
  contador: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  marcarTodas: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.pequeno, color: cores.coralEscuro },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espacos.md,
    padding: espacos.md,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
  },
  naoLida: { borderWidth: 1, borderColor: cores.borda },
  pressionado: { opacity: 0.85 },
  icone: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.coralClaro },
  iconeLido: { backgroundColor: cores.neutro },
  textos: { flex: 1, gap: 2 },
  titulo: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.medio, color: cores.texto },
  tituloLido: { fontFamily: fontes.media },
  mensagem: { fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  quando: { fontFamily: fontes.regular, fontSize: tamanhosFonte.minimo, color: cores.textoSuave, marginTop: 2 },
  bolinha: { width: 8, height: 8, marginTop: 6, borderRadius: 4, backgroundColor: cores.coral },
}))
