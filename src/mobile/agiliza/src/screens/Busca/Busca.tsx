import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { Link, Stack } from 'expo-router'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Icone } from '@/components/Icone/Icone'
import {
  buscarEstabelecimentos,
  type EstabelecimentoBusca,
  BuscaEstabelecimentoError,
} from '@/services/estabelecimentoService'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'

const FILTROS = [
  { value: 'distancia', label: 'Usar distância' },
  { value: 'preco', label: 'Preço' },
  { value: 'nome', label: 'Nome' },
  { value: 'avaliacao', label: 'Avaliação' },
] as const
type Filtro = (typeof FILTROS)[number]['value']

function distancia(valor: number | null): string {
  if (valor === null) return 'Distância não informada'
  return valor < 1 ? `${Math.round(valor * 1000)} m` : `${valor.toFixed(1).replace('.', ',')} km`
}

function nota(valor: number | null): string {
  return valor === null ? 'Sem avaliações' : `★ ${valor.toFixed(1).replace('.', ',')}`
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

function Mapa({ estabelecimentos }: { estabelecimentos: EstabelecimentoBusca[] }) {
  return (
    <View accessible accessibilityLabel="Mapa dos estabelecimentos" style={styles.mapa}>
      <View style={styles.linhaMapa} />
      <View style={styles.linhaMapaVertical} />
      <View style={styles.mapaLegenda}>
          <Icone nome="local" tamanho={16} cor={cores.coral} />
        <Text style={styles.mapaTexto}>Estabelecimentos próximos</Text>
      </View>
      {estabelecimentos.slice(0, 8).map((estabelecimento, indice) => (
        <View key={estabelecimento.id} style={[styles.marcador, [styles.marcadorUm, styles.marcadorDois, styles.marcadorTres][indice % 3]]}>
          <Icone nome="local" tamanho={22} cor={cores.coral} />
        </View>
      ))}
    </View>
  )
}

export function Busca() {
  const [nome, setNome] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('avaliacao')
  const [resultados, setResultados] = useState<EstabelecimentoBusca[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string>()

  useEffect(() => {
    let ativo = true
    const temporizador = setTimeout(() => {
      setCarregando(true)
      setErro(undefined)
      buscarEstabelecimentos({ nome, ordenarPor: filtro })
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
  }, [filtro, nome])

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
              onPress={() => setFiltro(opcao.value)}
              style={[styles.filtro, filtro === opcao.value && styles.filtroAtivo]}
            >
              <Text style={[styles.filtroTexto, filtro === opcao.value && styles.filtroTextoAtivo]}>{opcao.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Mapa estabelecimentos={resultadosFiltrados} />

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
            <Text style={styles.subtitulo}>{resultadosFiltrados.length} estabelecimentos encontrados</Text>
            {resultadosFiltrados.map((estabelecimento) => (
              <View key={estabelecimento.id} style={styles.cartao}>
                <View style={styles.iconeCartao}><Icone nome="casa" cor={cores.coral} /></View>
                <View style={styles.dados}>
                  <Text style={styles.nome}>{estabelecimento.nome}</Text>
                  <Text style={styles.endereco} numberOfLines={2}>{estabelecimento.endereco}</Text>
                <View style={styles.metricas}>
                    <Text style={styles.metrica}>{nota(estabelecimento.avaliacaoMedia)}</Text>
                    <Text style={styles.metrica}>{distancia(estabelecimento.distanciaKm)}</Text>
                  </View>
                </View>
                <Link
                  href={{ pathname: '/cliente/estabelecimento/[id]', params: { id: estabelecimento.id } }}
                  style={styles.detalhes}
                >
                  Detalhes
                </Link>
              </View>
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
  mapa: { height: 190, marginTop: espacos.sm, overflow: 'hidden', borderRadius: raios.cartao, backgroundColor: '#dce9e4' },
  linhaMapa: { position: 'absolute', top: 82, left: -30, width: '130%', height: 22, transform: [{ rotate: '-12deg' }], backgroundColor: '#f7f3dd' },
  linhaMapaVertical: { position: 'absolute', top: -20, left: '55%', width: 18, height: 240, transform: [{ rotate: '22deg' }], backgroundColor: '#f7f3dd' },
  mapaLegenda: { position: 'absolute', right: espacos.sm, bottom: espacos.sm, flexDirection: 'row', alignItems: 'center', gap: 4, padding: espacos.sm, borderRadius: raios.padrao, backgroundColor: 'rgba(255,255,255,0.9)' },
  mapaTexto: { fontFamily: fontes.media, fontSize: tamanhosFonte.pequeno, color: cores.texto },
  marcador: { position: 'absolute' }, marcadorUm: { top: 45, left: '25%' }, marcadorDois: { top: 105, left: '67%' }, marcadorTres: { top: 70, left: '82%' },
  carregando: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: espacos.sm, paddingVertical: espacos.lg },
  textoSuave: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  erro: { padding: espacos.md, borderRadius: raios.padrao, backgroundColor: cores.perigoFundo, fontFamily: fontes.media, color: cores.perigo },
  lista: { gap: espacos.sm, marginTop: espacos.sm },
  subtitulo: { marginBottom: espacos.xs, fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.texto },
  cartao: { flexDirection: 'row', gap: espacos.md, padding: espacos.md, borderWidth: 1, borderColor: cores.borda, borderRadius: raios.cartao, backgroundColor: cores.superficie },
  iconeCartao: { alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: 22, backgroundColor: cores.coralClaro },
  dados: { flex: 1, gap: 4 },
  nome: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  endereco: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  metricas: { flexDirection: 'row', gap: espacos.md },
  metrica: { fontFamily: fontes.media, fontSize: tamanhosFonte.pequeno, color: cores.texto },
  detalhes: { alignSelf: 'flex-start', marginTop: espacos.xs, fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.coral },
})
