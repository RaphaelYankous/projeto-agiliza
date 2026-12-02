import { useEffect, useMemo, useRef, useState } from 'react'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { Esqueleto } from '@/components/Esqueleto/Esqueleto'
import { haptics } from '@/utils/haptics'
import { ActivityIndicator, Alert, AppState, Linking, Pressable, ScrollView, Text, TextInput, View, type NativeEventSubscription } from 'react-native'
import { Stack, useLocalSearchParams } from 'expo-router'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Icone } from '@/components/Icone/Icone'
import { MapaEstabelecimentos } from '@/components/MapaEstabelecimentos/MapaEstabelecimentos'
import { useLocalizacao, type ModoSolicitacao } from '@/hooks/useLocalizacao'
import {
  buscarEstabelecimentos,
  type EstabelecimentoBusca,
  BuscaEstabelecimentoError,
} from '@/services/estabelecimentoService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { CartaoEstabelecimento } from './CartaoEstabelecimento'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

const FILTROS = [
  { value: 'distancia', label: 'Usar distância' },
  { value: 'preco', label: 'Preço' },
  { value: 'nome', label: 'Nome' },
  { value: 'avaliacao', label: 'Avaliação' },
] as const
type Filtro = (typeof FILTROS)[number]['value']

const MENSAGEM_RECUSADA = 'Para ordenar por distância, aceite o acesso à localização.'
const MENSAGEM_BLOQUEADA = 'Permissão de localização negada. Libere o acesso nas configurações do aparelho.'
const MENSAGEM_FALHA = 'Não foi possível obter sua localização. Tente novamente.'

function avisar(mensagem: string) {
  Alert.alert(mensagem, undefined, [{ text: 'OK' }])
}

function ordenarResultados(resultados: EstabelecimentoBusca[], filtro: Filtro): EstabelecimentoBusca[] {
  return [...resultados].sort((a, b) => {
    if (filtro === 'nome') return a.nome.localeCompare(b.nome, 'pt-BR')
    const valorA = filtro === 'distancia' ? a.distanciaKm : filtro === 'preco' ? a.precoMinimo : a.avaliacaoMedia
    const valorB = filtro === 'distancia' ? b.distanciaKm : filtro === 'preco' ? b.precoMinimo : b.avaliacaoMedia
    if (valorA === null || valorA === undefined) return 1
    if (valorB === null || valorB === undefined) return -1
    return filtro === 'avaliacao' ? valorB - valorA : valorA - valorB
  })
}

const CATEGORIAS = [
  { valor: 'cabelo', rotulo: 'Cabelo' },
  { valor: 'barba', rotulo: 'Barba' },
  { valor: 'unhas', rotulo: 'Unhas' },
  { valor: 'estetica', rotulo: 'Estética' },
  { valor: 'maquiagem', rotulo: 'Maquiagem' },
]

export function Busca() {
  const styles = useEstilos()
  const cores = useCores()
  const parametros = useLocalSearchParams<{ categoria?: string }>()
  const [categoria, setCategoria] = useState(parametros.categoria ?? '')
  const [categoriaRecebida, setCategoriaRecebida] = useState(parametros.categoria)
  const [bemAvaliados, setBemAvaliados] = useState(false)
  const [abertoAgora, setAbertoAgora] = useState(false)
  const [nome, setNome] = useState('')

  // Vindo da aba Início com outra categoria: aplica a nova escolha.
  if (parametros.categoria !== categoriaRecebida) {
    setCategoriaRecebida(parametros.categoria)
    setCategoria(parametros.categoria ?? '')
  }
  const localizacao = useLocalizacao()
  const [filtroEscolhido, setFiltroEscolhido] = useState<Filtro>()
  const filtro: Filtro = filtroEscolhido ?? (localizacao.posicao ? 'distancia' : 'avaliacao')
  const [resultados, setResultados] = useState<EstabelecimentoBusca[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string>()
  const { latitude: lat, longitude: lng } = localizacao.posicao ?? {}
  const [localizando, setLocalizando] = useState(false)
  const solicitando = useRef(false)
  const escolhaDuranteSolicitacao = useRef(false)
  const voltaDasConfiguracoes = useRef<NativeEventSubscription | null>(null)
  const filtroExibido: Filtro = localizando ? 'distancia' : filtro
  const buscando = carregando || localizando

  useEffect(() => () => voltaDasConfiguracoes.current?.remove(), [])

  async function solicitarLocalizacao(modo: ModoSolicitacao) {
    solicitando.current = true
    escolhaDuranteSolicitacao.current = false
    const resultado = await localizacao.solicitar(modo, () => setLocalizando(true))
    solicitando.current = false
    if (escolhaDuranteSolicitacao.current) return
    if (resultado === 'obtida') {
      setCarregando(true)
      setFiltroEscolhido('distancia')
    }
    setLocalizando(false)
    if (resultado === 'falhou') avisar(MENSAGEM_FALHA)
    if (resultado === 'recusada' && modo === 'pedir') avisar(MENSAGEM_RECUSADA)
    if (resultado === 'bloqueada') {
      Alert.alert(MENSAGEM_BLOQUEADA, undefined, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Abrir configurações', onPress: abrirConfiguracoes },
      ])
    }
  }

  function abrirConfiguracoes() {
    voltaDasConfiguracoes.current?.remove()
    voltaDasConfiguracoes.current = AppState.addEventListener('change', (estado) => {
      if (estado !== 'active') return
      voltaDasConfiguracoes.current?.remove()
      voltaDasConfiguracoes.current = null
      void solicitarLocalizacao('consultar')
    })
    void Linking.openSettings()
  }

  function escolherFiltro(escolhido: Filtro) {
    if (escolhido === 'distancia' && !localizacao.posicao) {
      if (!solicitando.current) void solicitarLocalizacao('pedir')
      return
    }
    if (solicitando.current) {
      escolhaDuranteSolicitacao.current = true
      setLocalizando(false)
    }
    setFiltroEscolhido(escolhido)
  }

  useEffect(() => {
    if (localizacao.carregando || localizando) return
    let ativo = true
    const temporizador = setTimeout(() => {
      setCarregando(true)
      setErro(undefined)
      buscarEstabelecimentos({
        nome,
        ordenarPor: filtro,
        lat,
        lng,
        categoria: categoria || undefined,
        notaMinima: bemAvaliados ? 4 : undefined,
        abertoAgora: abertoAgora || undefined,
      })
        .then((dados) => {
          if (ativo) setResultados(dados)
        })
        .catch((falha: unknown) => {
          if (!ativo) return
          setErro(falha instanceof BuscaEstabelecimentoError ? falha.message : 'Não foi possível buscar agora.')
        })
        .finally(() => {
          if (ativo) setCarregando(false)
        })
    }, 300)
    return () => {
      ativo = false
      clearTimeout(temporizador)
    }
  }, [filtro, lat, lng, localizacao.carregando, localizando, nome, categoria, bemAvaliados, abertoAgora])

  function alternar(acao: () => void) {
    haptics.selecao()
    acao()
  }

  const resultadosFiltrados = useMemo(
    () => ordenarResultados(resultados, filtro),
    [filtro, resultados],
  )

  return (
    <>
      <Stack.Screen options={{ title: 'Buscar' }} />
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={styles.titulo}>Encontre seu próximo cuidado</Text>
        <Text style={styles.descricao}>Busque serviços e salões perto de você.</Text>

        <View style={styles.busca}>
          <Icone nome="busca" tamanho={20} cor={cores.textoSuave} />
          <TextInput
            accessibilityLabel="Buscar serviço ou salão"
            placeholder="Buscar serviço ou salão"
            placeholderTextColor={cores.textoSuave}
            value={nome}
            onChangeText={setNome}
            style={styles.input}
            returnKeyType="search"
          />
          {!!nome && (
            <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" onPress={() => setNome('')}>
              <Icone nome="fechar" tamanho={18} cor={cores.textoSuave} />
            </Pressable>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtros}>
          {FILTROS.map((opcao) => (
            <Pressable
              key={opcao.value}
              accessibilityRole="button"
              accessibilityState={{ selected: filtroExibido === opcao.value }}
              onPress={() => escolherFiltro(opcao.value)}
              style={[styles.filtro, filtroExibido === opcao.value && styles.filtroAtivo]}
            >
              <Text style={[styles.filtroTexto, filtroExibido === opcao.value && styles.filtroTextoAtivo]}>{opcao.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtros}>
          {CATEGORIAS.map((opcao) => {
            const ativa = categoria === opcao.valor
            return (
              <Pressable
                key={opcao.valor}
                accessibilityRole="button"
                accessibilityLabel={`Categoria ${opcao.rotulo}`}
                accessibilityState={{ selected: ativa }}
                onPress={() => alternar(() => setCategoria(ativa ? '' : opcao.valor))}
                style={[styles.chip, ativa && styles.chipAtivo]}
              >
                <Text style={[styles.chipTexto, ativa && styles.chipTextoAtivo]}>{opcao.rotulo}</Text>
              </Pressable>
            )
          })}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: bemAvaliados }}
            onPress={() => alternar(() => setBemAvaliados((v) => !v))}
            style={[styles.chip, bemAvaliados && styles.chipAtivo]}
          >
            <Text style={[styles.chipTexto, bemAvaliados && styles.chipTextoAtivo]}>★ Nota 4+</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: abertoAgora }}
            onPress={() => alternar(() => setAbertoAgora((v) => !v))}
            style={[styles.chip, abertoAgora && styles.chipAtivo]}
          >
            <Text style={[styles.chipTexto, abertoAgora && styles.chipTextoAtivo]}>Aberto agora</Text>
          </Pressable>
        </ScrollView>

        <MapaEstabelecimentos estabelecimentos={resultadosFiltrados} cliente={localizacao.posicao} />

        {buscando && (
          <View>
            <View style={styles.carregando}>
              <ActivityIndicator color={cores.texto} />
              <Text style={styles.textoSuave}>Buscando estabelecimentos…</Text>
            </View>
            <Esqueleto variante="lista" quantidade={3} rotulo="Buscando estabelecimentos" />
          </View>
        )}
        {erro && <Text accessibilityRole="alert" style={styles.erro}>{erro}</Text>}
        {!buscando && !erro && resultadosFiltrados.length === 0 && (
          <EstadoVazio icone="busca" titulo="Nenhum estabelecimento encontrado" descricao="Tente outro serviço ou categoria." />
        )}
        {!buscando && !erro && resultadosFiltrados.length > 0 && (
          <View style={styles.lista}>
            <Text style={styles.subtitulo}>
              {resultadosFiltrados.length === 1
                ? '1 estabelecimento encontrado'
                : `${resultadosFiltrados.length} estabelecimentos encontrados`}
            </Text>
            {resultadosFiltrados.map((estabelecimento, indice) => (
              <Animated.View key={estabelecimento.id} entering={FadeInDown.delay(Math.min(indice, 8) * 40)}>
                <CartaoEstabelecimento estabelecimento={estabelecimento} />
              </Animated.View>
            ))}
          </View>
        )}
      </ScrollView>
    </>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  conteudo: { padding: espacos.md, gap: espacos.sm, backgroundColor: cores.fundo },
  titulo: { marginTop: espacos.sm, fontFamily: fontes.negrito, fontSize: tamanhosFonte.titulo, color: cores.texto },
  descricao: { marginBottom: espacos.sm, fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  busca: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm, minHeight: 52, paddingHorizontal: espacos.md, borderWidth: 1, borderColor: cores.linhaSuave, borderRadius: raios.cartao, backgroundColor: cores.superficie, ...sombras.leve },
  input: { flex: 1, height: 50, fontFamily: fontes.regular, fontSize: tamanhosFonte.normal, color: cores.texto },
  filtros: { gap: espacos.sm, paddingVertical: espacos.sm },
  filtro: { paddingHorizontal: espacos.md, paddingVertical: espacos.sm, borderWidth: 1, borderColor: cores.borda, borderRadius: 999, backgroundColor: cores.superficie },
  filtroAtivo: { borderColor: cores.coral, backgroundColor: cores.coralClaro },
  filtroTexto: { fontFamily: fontes.media, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  filtroTextoAtivo: { color: cores.coralEscuro },
  chip: { paddingHorizontal: espacos.md, paddingVertical: 6, borderRadius: 999, backgroundColor: cores.neutro },
  chipAtivo: { backgroundColor: cores.marca },
  chipTexto: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.pequeno, color: cores.texto },
  chipTextoAtivo: { color: cores.branco },
  carregando: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: espacos.sm, paddingVertical: espacos.lg },
  textoSuave: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  erro: { padding: espacos.md, borderRadius: raios.padrao, backgroundColor: cores.perigoFundo, fontFamily: fontes.media, color: cores.perigo },
  lista: { gap: espacos.sm, marginTop: espacos.sm },
  subtitulo: { marginBottom: espacos.xs, fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.texto },
}))
