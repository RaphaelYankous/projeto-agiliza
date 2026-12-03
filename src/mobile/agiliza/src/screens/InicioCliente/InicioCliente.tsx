import { router, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated'
import { Esqueleto } from '@/components/Esqueleto/Esqueleto'
import { Icone, type NomeIcone } from '@/components/Icone/Icone'
import { useCores } from '@/contexts/TemaContext'
import { listarMeusAgendamentos, STATUS_AGENDAMENTO, type AgendamentoDoCliente } from '@/services/agendamentosService'
import type { EstabelecimentoBusca } from '@/services/estabelecimentoService'
import { listarFavoritos, listarRecentes, tempoRelativo, type AgendamentoRecente } from '@/services/novidadesService'
import { criarEstilos } from '@/styles/criarEstilos'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { haptics } from '@/utils/haptics'

const CATEGORIAS: { valor: string; rotulo: string; icone: NomeIcone }[] = [
  { valor: 'cabelo', rotulo: 'Cabelo', icone: 'tesoura' },
  { valor: 'barba', rotulo: 'Barba', icone: 'pessoa' },
  { valor: 'unhas', rotulo: 'Unhas', icone: 'estrela' },
  { valor: 'estetica', rotulo: 'Estética', icone: 'coracao' },
  { valor: 'maquiagem', rotulo: 'Maquiagem', icone: 'raio' },
]

function saudacao(hora: number) {
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

function quandoFalta(iso: string, agora = new Date()) {
  const minutos = Math.round((new Date(iso).getTime() - agora.getTime()) / 60_000)
  if (minutos < 60) return `em ${Math.max(minutos, 1)} min`
  const horas = Math.round(minutos / 60)
  if (horas < 24) return `em ${horas} h`
  const dias = Math.round(horas / 24)
  return dias === 1 ? 'amanhã' : `em ${dias} dias`
}

function precoBRL(centavos: number) {
  return (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

type Dados = { proximo: AgendamentoDoCliente | null; recentes: AgendamentoRecente[]; favoritos: EstabelecimentoBusca[] }

/** Aba Início do cliente: próximo horário, "agende de novo", categorias e favoritos. */
const maiusculaInicial = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)

export function InicioCliente() {
  const styles = useEstilos()
  const cores = useCores()
  const [dados, setDados] = useState<Dados | null>(null)
  const [atualizando, setAtualizando] = useState(false)

  const carregar = useCallback(async () => {
    const [agendamentos, recentes, favoritos] = await Promise.all([
      listarMeusAgendamentos().catch(() => [] as AgendamentoDoCliente[]),
      listarRecentes().catch(() => [] as AgendamentoRecente[]),
      listarFavoritos().catch(() => [] as EstabelecimentoBusca[]),
    ])
    const agora = Date.now()
    const proximo = (Array.isArray(agendamentos) ? agendamentos : [])
      .filter((item) => item.status === STATUS_AGENDAMENTO.PENDENTE && new Date(item.dataHoraInicio).getTime() > agora)
      .sort((a, b) => a.dataHoraInicio.localeCompare(b.dataHoraInicio))[0] ?? null
    setDados({ proximo, recentes, favoritos })
  }, [])

  useFocusEffect(
    useCallback(() => {
      void carregar()
    }, [carregar]),
  )

  async function atualizar() {
    setAtualizando(true)
    await carregar()
    setAtualizando(false)
  }

  const agora = new Date()
  const dataExtenso = maiusculaInicial(agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }))

  return (
    <ScrollView
      style={styles.tela}
      contentContainerStyle={styles.conteudo}
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={() => void atualizar()} tintColor={cores.texto} />}
    >
      <Animated.View entering={FadeInDown.duration(350)} style={styles.cabecalho}>
        <View style={styles.cabecalhoTextos}>
          <Text style={styles.data}>{dataExtenso}</Text>
          <Text style={styles.titulo} accessibilityRole="header">{saudacao(agora.getHours())}!</Text>
        </View>
      </Animated.View>

      <Pressable
        accessibilityRole="search"
        onPress={() => router.push('/cliente/busca')}
        style={({ pressed }) => [styles.busca, pressed && styles.pressionado]}
      >
        <Icone nome="busca" cor={cores.textoSuave} />
        <Text style={styles.buscaTexto}>Buscar salão, barbearia ou serviço</Text>
      </Pressable>

      {!dados ? (
        <Esqueleto variante="cartoes" quantidade={2} rotulo="Carregando início" />
      ) : (
        <>
          {dados.proximo ? (
            <Animated.View entering={FadeInDown.delay(80).duration(400)}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Próximo horário: ${dados.proximo.servico.nome} ${quandoFalta(dados.proximo.dataHoraInicio)}`}
                onPress={() => router.push('/cliente/agenda')}
                style={({ pressed }) => [styles.proximo, pressed && styles.pressionado]}
              >
                <View style={styles.proximoTopo}>
                  <Text style={styles.proximoRotulo}>Seu próximo horário</Text>
                  <View style={styles.selo}>
                    <Text style={styles.seloTexto}>{quandoFalta(dados.proximo.dataHoraInicio)}</Text>
                  </View>
                </View>
                <Text style={styles.proximoServico}>{dados.proximo.servico.nome}</Text>
                <Text style={styles.proximoDetalhe}>
                  com {dados.proximo.profissional.nome} · {dados.proximo.estabelecimento.nome}
                </Text>
                <View style={styles.proximoRodape}>
                  <Icone nome="calendario" tamanho={16} cor={cores.textoSuave} />
                  <Text style={styles.proximoQuando}>
                    {maiusculaInicial(new Date(dados.proximo.dataHoraInicio).toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }))}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>
          ) : (
            <Animated.View entering={FadeInDown.delay(80)} style={styles.convite}>
              <Text style={styles.conviteTitulo}>Que tal se cuidar esta semana?</Text>
              <Text style={styles.conviteTexto}>Encontre um horário perto de você em poucos toques.</Text>
            </Animated.View>
          )}

          <Text style={styles.secao} accessibilityRole="header">Categorias</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.trilho}>
            {CATEGORIAS.map((categoria, indice) => (
              <Animated.View key={categoria.valor} entering={FadeInRight.delay(indice * 50)}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Categoria ${categoria.rotulo}`}
                  onPress={() => {
                    haptics.selecao()
                    router.push({ pathname: '/cliente/busca', params: { categoria: categoria.valor } })
                  }}
                  style={({ pressed }) => [styles.categoria, pressed && styles.pressionado]}
                >
                  <View style={styles.categoriaIcone}>
                    <Icone nome={categoria.icone} tamanho={18} cor={cores.textoSuave} />
                  </View>
                  <Text style={styles.categoriaTexto}>{categoria.rotulo}</Text>
                </Pressable>
              </Animated.View>
            ))}
          </ScrollView>

          {dados.recentes.length > 0 && (
            <>
              <Text style={styles.secao} accessibilityRole="header">Agende de novo</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.trilho}>
                {dados.recentes.map((item, indice) => (
                  <Animated.View key={`${item.servico.id}-${item.profissional.id}`} entering={FadeInRight.delay(indice * 60)}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Agendar ${item.servico.nome} com ${item.profissional.nome} de novo`}
                      onPress={() => {
                        haptics.toque()
                        router.push({
                          pathname: '/cliente/horarios',
                          params: {
                            estabelecimentoId: item.estabelecimento.id,
                            servicoId: item.servico.id,
                            profissionalId: item.profissional.id,
                            servicoNome: item.servico.nome,
                            profissionalNome: item.profissional.nome,
                            duracao: String(item.servico.duracao),
                          },
                        })
                      }}
                      style={({ pressed }) => [styles.recente, pressed && styles.pressionado]}
                    >
                      <Text style={styles.recenteServico} numberOfLines={1}>{item.servico.nome}</Text>
                      <Text style={styles.recenteDetalhe} numberOfLines={1}>com {item.profissional.nome}</Text>
                      <Text style={styles.recenteDetalhe} numberOfLines={1}>{item.estabelecimento.nome}</Text>
                      <View style={styles.recenteRodape}>
                        <Text style={styles.recenteQuando}>{tempoRelativo(item.ultimaVez)}</Text>
                        <Text style={styles.recentePreco}>{precoBRL(item.servico.preco)}</Text>
                      </View>
                    </Pressable>
                  </Animated.View>
                ))}
              </ScrollView>
            </>
          )}

          {dados.favoritos.length > 0 && (
            <>
              <Text style={styles.secao} accessibilityRole="header">Seus favoritos</Text>
              <View style={styles.favoritos}>
                {dados.favoritos.map((item, indice) => (
                  <Animated.View key={item.id} entering={FadeInDown.delay(indice * 50)}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Abrir ${item.nome}`}
                      onPress={() => router.push({ pathname: '/cliente/estabelecimento/[id]', params: { id: item.id } })}
                      style={({ pressed }) => [styles.favorito, pressed && styles.pressionado]}
                    >
                      <View style={styles.favoritoIcone}>
                        <Icone nome="coracao" tamanho={18} cor={cores.coral} preenchido />
                      </View>
                      <View style={styles.favoritoTextos}>
                        <Text style={styles.favoritoNome} numberOfLines={1}>{item.nome}</Text>
                        <Text style={styles.favoritoInfo}>
                          ★ {item.avaliacaoMedia?.toLocaleString('pt-BR', { minimumFractionDigits: 1 }) ?? 'Novo'}
                          {item.abertoAgora !== undefined ? ` · ${item.abertoAgora ? 'Aberto agora' : 'Fechado'}` : ''}
                        </Text>
                      </View>
                      <Icone nome="seta-direita" cor={cores.textoSuave} />
                    </Pressable>
                  </Animated.View>
                ))}
              </View>
            </>
          )}
        </>
      )}
    </ScrollView>
  )
}

const useEstilos = criarEstilos((cores) => ({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espacos.md, paddingBottom: espacos.xxl, gap: espacos.md },
  pressionado: { opacity: 0.85 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cabecalhoTextos: { gap: 2 },
  data: { fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  titulo: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.titulo, letterSpacing: -0.4, color: cores.texto },
  botaoRedondo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  busca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    paddingHorizontal: 14,
    height: 46,
    borderRadius: raios.padrao,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  buscaTexto: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  proximo: {
    gap: 2,
    padding: espacos.md,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderLeftWidth: 3,
    borderLeftColor: cores.coral,
  },
  proximoTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  proximoRotulo: { fontFamily: fontes.media, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  selo: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: raios.pequeno, borderWidth: 1, borderColor: cores.borda },
  seloTexto: { fontFamily: fontes.media, fontSize: tamanhosFonte.minimo, color: cores.texto },
  proximoServico: { marginTop: espacos.xs, fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.secao, letterSpacing: -0.3, color: cores.texto },
  proximoDetalhe: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  proximoRodape: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    marginTop: espacos.md,
    paddingTop: espacos.sm + 4,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  proximoQuando: { fontFamily: fontes.media, fontSize: tamanhosFonte.medio, color: cores.texto },
  convite: {
    gap: espacos.xs,
    padding: espacos.md,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  conviteTitulo: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  conviteTexto: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  secao: { marginTop: espacos.sm, fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.subtitulo - 1, color: cores.texto },
  trilho: { gap: espacos.sm, paddingRight: espacos.md },
  categoria: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: raios.pilula,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  categoriaIcone: { alignItems: 'center', justifyContent: 'center' },
  categoriaTexto: { fontFamily: fontes.media, fontSize: tamanhosFonte.pequeno, color: cores.texto },
  recente: {
    width: 200,
    gap: 2,
    padding: espacos.md,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  recenteServico: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio + 1, color: cores.texto },
  recenteDetalhe: { fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  recenteRodape: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: espacos.sm,
    paddingTop: espacos.sm,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  recenteQuando: { fontFamily: fontes.regular, fontSize: tamanhosFonte.minimo, color: cores.textoSuave },
  recentePreco: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.pequeno, color: cores.texto },
  favoritos: {
    overflow: 'hidden',
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  favorito: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    paddingVertical: 12,
    paddingHorizontal: espacos.md,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    marginTop: -1,
  },
  favoritoIcone: { width: 36, height: 36, borderRadius: raios.padrao, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.neutro },
  favoritoTextos: { flex: 1, gap: 2 },
  favoritoNome: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio + 1, color: cores.texto },
  favoritoInfo: { fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
}))
