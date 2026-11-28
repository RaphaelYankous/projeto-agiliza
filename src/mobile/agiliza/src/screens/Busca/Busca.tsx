import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { Stack } from 'expo-router'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Icone } from '@/components/Icone/Icone'
import { MapaEstabelecimentos } from '@/components/MapaEstabelecimentos/MapaEstabelecimentos'
import { useLocalizacao } from '@/hooks/useLocalizacao'
import {
  buscarEstabelecimentos,
  type EstabelecimentoBusca,
  BuscaEstabelecimentoError,
} from '@/services/estabelecimentoService'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { CartaoEstabelecimento } from './CartaoEstabelecimento'

const FILTROS = [
  { value: 'distancia', label: 'Usar distância' },
  { value: 'preco', label: 'Preço' },
  { value: 'nome', label: 'Nome' },
  { value: 'avaliacao', label: 'Avaliação' },
] as const
type Filtro = (typeof FILTROS)[number]['value']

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

export function Busca() {
  const [nome, setNome] = useState('')
  const localizacao = useLocalizacao()
  const [filtroEscolhido, setFiltroEscolhido] = useState<Filtro>()
  const filtro: Filtro = filtroEscolhido ?? (localizacao.posicao ? 'distancia' : 'avaliacao')
  const [resultados, setResultados] = useState<EstabelecimentoBusca[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string>()
  const { latitude: lat, longitude: lng } = localizacao.posicao ?? {}

  useEffect(() => {
    if (localizacao.carregando) return
    let ativo = true
    const temporizador = setTimeout(() => {
      setCarregando(true)
      setErro(undefined)
      buscarEstabelecimentos({ nome, ordenarPor: filtro, lat, lng })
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
  }, [filtro, lat, lng, localizacao.carregando, nome])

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
              accessibilityState={{ selected: filtro === opcao.value }}
              onPress={() => setFiltroEscolhido(opcao.value)}
              style={[styles.filtro, filtro === opcao.value && styles.filtroAtivo]}
            >
              <Text style={[styles.filtroTexto, filtro === opcao.value && styles.filtroTextoAtivo]}>{opcao.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <MapaEstabelecimentos estabelecimentos={resultadosFiltrados} />

        {carregando && (
          <View style={styles.carregando}>
            <ActivityIndicator color={cores.coral} />
            <Text style={styles.textoSuave}>Buscando estabelecimentos…</Text>
          </View>
        )}
        {erro && <Text accessibilityRole="alert" style={styles.erro}>{erro}</Text>}
        {!carregando && !erro && resultadosFiltrados.length === 0 && (
          <EstadoVazio icone="busca" titulo="Nenhum estabelecimento encontrado" descricao="Tente outro serviço ou categoria." />
        )}
        {!carregando && !erro && resultadosFiltrados.length > 0 && (
          <View style={styles.lista}>
            <Text style={styles.subtitulo}>
              {resultadosFiltrados.length === 1
                ? '1 estabelecimento encontrado'
                : `${resultadosFiltrados.length} estabelecimentos encontrados`}
            </Text>
            {resultadosFiltrados.map((estabelecimento) => (
              <CartaoEstabelecimento key={estabelecimento.id} estabelecimento={estabelecimento} />
            ))}
          </View>
        )}
      </ScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  conteudo: { padding: espacos.md, gap: espacos.sm, backgroundColor: cores.fundo },
  titulo: { marginTop: espacos.sm, fontFamily: fontes.negrito, fontSize: tamanhosFonte.titulo, color: cores.texto },
  descricao: { marginBottom: espacos.sm, fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  busca: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm, minHeight: 52, paddingHorizontal: espacos.md, borderWidth: 1, borderColor: cores.borda, borderRadius: raios.cartao, backgroundColor: cores.superficie },
  input: { flex: 1, height: 50, fontFamily: fontes.regular, fontSize: tamanhosFonte.normal, color: cores.texto },
  filtros: { gap: espacos.sm, paddingVertical: espacos.sm },
  filtro: { paddingHorizontal: espacos.md, paddingVertical: espacos.sm, borderWidth: 1, borderColor: cores.borda, borderRadius: 999, backgroundColor: cores.superficie },
  filtroAtivo: { borderColor: cores.coral, backgroundColor: cores.coralClaro },
  filtroTexto: { fontFamily: fontes.media, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  filtroTextoAtivo: { color: cores.coralEscuro },
  carregando: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: espacos.sm, paddingVertical: espacos.lg },
  textoSuave: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  erro: { padding: espacos.md, borderRadius: raios.padrao, backgroundColor: cores.perigoFundo, fontFamily: fontes.media, color: cores.perigo },
  lista: { gap: espacos.sm, marginTop: espacos.sm },
  subtitulo: { marginBottom: espacos.xs, fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.texto },
})
