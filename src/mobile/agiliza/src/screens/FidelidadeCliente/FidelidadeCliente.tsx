import { router, useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { listarMeusPontos, type PontosNoEstabelecimento } from '@/services/fidelidadeService'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { CartaoPontos } from './CartaoPontos'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoCarga =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'pronto'; estabelecimentos: PontosNoEstabelecimento[]; falhouRecarga: boolean }

const ERRO_CARGA = 'Não foi possível carregar seus pontos. Verifique sua conexão e tente novamente.'

function Separador() {
  const styles = useEstilos()
  return <View style={styles.separador} />
}

export function FidelidadeCliente() {
  const styles = useEstilos()
  const cores = useCores()
  const [estado, setEstado] = useState<EstadoCarga>({ status: 'carregando' })
  const [atualizando, setAtualizando] = useState(false)
  const ultimaCarga = useRef(0)

  const carregar = useCallback(async () => {
    const carga = ++ultimaCarga.current
    try {
      const estabelecimentos = await listarMeusPontos()
      if (carga !== ultimaCarga.current) return
      setEstado({ status: 'pronto', estabelecimentos, falhouRecarga: false })
    } catch {
      if (carga !== ultimaCarga.current) return
      setEstado((anterior) =>
        anterior.status === 'pronto' ? { ...anterior, falhouRecarga: true } : { status: 'erro' },
      )
    } finally {
      if (carga === ultimaCarga.current) setAtualizando(false)
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      void carregar()
      return () =>
        setEstado((anterior) => (anterior.status === 'pronto' ? { ...anterior, falhouRecarga: false } : anterior))
    }, [carregar]),
  )

  function atualizar() {
    setEstado((anterior) => (anterior.status === 'pronto' ? { ...anterior, falhouRecarga: false } : anterior))
    setAtualizando(true)
    void carregar()
  }

  function tentarNovamente() {
    setEstado({ status: 'carregando' })
    void carregar()
  }

  function abrirPremios(estabelecimento: PontosNoEstabelecimento) {
    router.push({
      pathname: '/cliente/fidelidade/[id]',
      params: { id: estabelecimento.id, nome: estabelecimento.nome },
    })
  }

  const puxarParaAtualizar = (
    <RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />
  )

  if (estado.status === 'carregando') {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando pontos" />
      </View>
    )
  }

  if (estado.status === 'erro') {
    return (
      <ScrollView
        testID="erro-pontos"
        style={styles.pagina}
        contentContainerStyle={styles.conteudoErro}
        refreshControl={puxarParaAtualizar}
      >
        <Alerta variante="erro">{ERRO_CARGA}</Alerta>
        <Botao variante="secundario" larguraTotal onPress={tentarNovamente}>
          Tentar novamente
        </Botao>
      </ScrollView>
    )
  }

  const { estabelecimentos, falhouRecarga } = estado
  const vazio = estabelecimentos.length === 0

  return (
    <FlatList
      testID="lista-pontos"
      style={styles.pagina}
      contentContainerStyle={[styles.conteudo, vazio && styles.conteudoVazio]}
      data={estabelecimentos}
      keyExtractor={(estabelecimento) => estabelecimento.id}
      renderItem={({ item }) => <CartaoPontos estabelecimento={item} aoAbrir={abrirPremios} />}
      ItemSeparatorComponent={Separador}
      refreshControl={puxarParaAtualizar}
      ListHeaderComponent={
        falhouRecarga || !vazio ? (
          <View style={styles.cabecalho}>
            {falhouRecarga && <Alerta variante="erro">{ERRO_CARGA}</Alerta>}
            {!vazio && (
              <Text style={styles.introducao}>
                Seus pontos em cada estabelecimento. Eles valem só nos prêmios do lugar onde foram ganhos.
              </Text>
            )}
          </View>
        ) : undefined
      }
      ListFooterComponent={
        vazio ? undefined : (
          <View style={styles.rodape}>
            <Alerta variante="informacao">Toque num estabelecimento para ver os prêmios dele.</Alerta>
          </View>
        )
      }
      ListEmptyComponent={
        <EstadoVazio
          icone="presente"
          titulo="Nenhum ponto ainda"
          descricao="Seus pontos aparecem aqui depois do primeiro atendimento concluído num estabelecimento com programa de fidelidade."
        />
      }
    />
  )
}

const useEstilos = criarEstilos((cores) => ({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.fundo,
  },
  pagina: {
    backgroundColor: cores.fundo,
  },
  conteudo: {
    flexGrow: 1,
    padding: espacos.md,
  },
  conteudoErro: {
    gap: espacos.md,
    padding: espacos.md,
  },
  conteudoVazio: {
    justifyContent: 'center',
  },
  cabecalho: {
    gap: espacos.md,
    marginBottom: espacos.md,
  },
  introducao: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  separador: {
    height: 12,
  },
  rodape: {
    marginTop: espacos.md,
  },
}))
