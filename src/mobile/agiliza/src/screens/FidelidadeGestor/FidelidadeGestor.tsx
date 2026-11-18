import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { buscarMeuEstabelecimento, listarServicos, type Servico } from '@/services/estabelecimentoService'
import { listarPremios, type Premio } from '@/services/premiosService'
import { cores, espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { CartaoPremio } from './CartaoPremio'

type Mensagem = {
  variante: 'erro' | 'sucesso'
  texto: string
}

const ERRO_CARGA = 'Não foi possível carregar os prêmios agora. Tente novamente em instantes.'

export function FidelidadeGestor() {
  const [carregando, setCarregando] = useState(true)
  const [atualizando, setAtualizando] = useState(false)
  const [semEstabelecimento, setSemEstabelecimento] = useState(false)
  const [fidelidade, setFidelidade] = useState(true)
  const [servicos, setServicos] = useState<Servico[] | null>(null)
  const [premios, setPremios] = useState<Premio[]>([])
  const [mensagem, setMensagem] = useState<Mensagem | null>(null)
  const ultimaCarga = useRef(0)

  const carregar = useCallback(async () => {
    const carga = ++ultimaCarga.current
    const atual = () => carga === ultimaCarga.current
    try {
      const estabelecimento = await buscarMeuEstabelecimento()
      if (!estabelecimento) {
        if (atual()) setSemEstabelecimento(true)
        return
      }
      const [novosPremios, novosServicos] = await Promise.all([
        listarPremios(),
        listarServicos(estabelecimento.id),
      ])
      if (!atual()) return
      setSemEstabelecimento(false)
      setFidelidade(estabelecimento.fidelidade)
      setPremios(novosPremios)
      setServicos(novosServicos)
    } catch {
      if (atual()) setMensagem({ variante: 'erro', texto: ERRO_CARGA })
    } finally {
      if (atual()) {
        setCarregando(false)
        setAtualizando(false)
      }
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      void carregar()
      return () => setMensagem(null)
    }, [carregar]),
  )

  function atualizar() {
    setMensagem(null)
    setAtualizando(true)
    void carregar()
  }

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.navy} accessibilityLabel="Carregando prêmios" />
      </View>
    )
  }

  if (semEstabelecimento) {
    return (
      <View style={styles.centro}>
        <Text style={styles.semEstabelecimento}>Você ainda não possui um estabelecimento cadastrado.</Text>
      </View>
    )
  }

  const semServicos = servicos?.length === 0

  return (
    <FlatList
      testID="lista-premios"
      style={styles.pagina}
      contentContainerStyle={styles.conteudo}
      data={premios}
      keyExtractor={(premio) => premio.id}
      renderItem={({ item }) => <CartaoPremio premio={item} />}
      ItemSeparatorComponent={Separador}
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} />}
      ListHeaderComponent={
        <View style={styles.cabecalho}>
          {mensagem && <Alerta variante={mensagem.variante}>{mensagem.texto}</Alerta>}
          {!fidelidade && (
            <Alerta variante="atencao">
              <Text style={styles.negrito}>Fidelidade desligada.</Text> Os clientes não veem estes prêmios. Ligue o
              programa nos dados do estabelecimento.
            </Alerta>
          )}
          {semServicos && (
            <Alerta variante="informacao">
              Cadastre um serviço antes de criar um prêmio. Cada prêmio é um desconto num serviço do estabelecimento.
            </Alerta>
          )}
          <Botao icone="mais" larguraTotal desabilitado={!servicos?.length}>
            Novo prêmio
          </Botao>
        </View>
      }
      ListEmptyComponent={servicos ? <EstadoVazio icone="estrela" titulo="Nenhum prêmio cadastrado." /> : undefined}
    />
  )
}

function Separador() {
  return <View style={styles.separador} />
}

const styles = StyleSheet.create({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: espacos.lg,
    backgroundColor: cores.fundo,
  },
  semEstabelecimento: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
    textAlign: 'center',
  },
  pagina: {
    backgroundColor: cores.fundo,
  },
  conteudo: {
    flexGrow: 1,
    padding: espacos.md,
  },
  cabecalho: {
    gap: espacos.md,
    marginBottom: espacos.md,
  },
  negrito: {
    fontFamily: fontes.seminegrito,
  },
  separador: {
    height: 12,
  },
})
