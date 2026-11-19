import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import { buscarMeuEstabelecimento, listarServicos, type Servico } from '@/services/estabelecimentoService'
import { excluirPremio, listarPremios, type Premio } from '@/services/premiosService'
import { cores, espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { CartaoPremio } from './CartaoPremio'
import { pontos } from './formatoPremio'

type Mensagem = {
  variante: 'erro' | 'sucesso'
  texto: string
}

const ERRO_CARGA = 'Não foi possível carregar os prêmios agora. Tente novamente em instantes.'
const ERRO_EXCLUSAO = 'Não foi possível excluir o prêmio agora. Tente novamente em instantes.'

const MENSAGENS_SALVO: Record<string, string> = {
  criado: 'Prêmio cadastrado.',
  editado: 'Prêmio atualizado.',
}

export function FidelidadeGestor() {
  const { salvo } = useLocalSearchParams<{ salvo?: string }>()
  const [carregando, setCarregando] = useState(true)
  const [atualizando, setAtualizando] = useState(false)
  const [semEstabelecimento, setSemEstabelecimento] = useState(false)
  const [estabelecimentoId, setEstabelecimentoId] = useState<string>()
  const [fidelidade, setFidelidade] = useState(true)
  const [servicos, setServicos] = useState<Servico[] | null>(null)
  const [premios, setPremios] = useState<Premio[]>([])
  const [mensagem, setMensagem] = useState<Mensagem | null>(null)
  const [salvoAnterior, setSalvoAnterior] = useState<string>()
  const [premioExcluir, setPremioExcluir] = useState<Premio | null>(null)
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)
  const [excluindo, setExcluindo] = useState(false)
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
      setEstabelecimentoId(estabelecimento.id)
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

  if (salvo !== salvoAnterior) {
    setSalvoAnterior(salvo)
    if (salvo && MENSAGENS_SALVO[salvo]) setMensagem({ variante: 'sucesso', texto: MENSAGENS_SALVO[salvo] })
  }

  useEffect(() => {
    if (salvo) router.setParams({ salvo: undefined })
  }, [salvo])

  useFocusEffect(
    useCallback(() => {
      void carregar()
      return () => setMensagem(null)
    }, [carregar]),
  )

  function novoPremio() {
    router.push({ pathname: '/gestor/premios/novo', params: { estabelecimentoId: estabelecimentoId! } })
  }

  function editar(premio: Premio) {
    router.push({
      pathname: '/gestor/premios/[id]',
      params: {
        id: premio.id,
        estabelecimentoId: estabelecimentoId!,
        servicoId: premio.servico.id,
        desconto: String(premio.desconto),
        pontos: String(premio.pontosNecessarios),
      },
    })
  }

  function pedirExclusao(premio: Premio) {
    setPremioExcluir(premio)
    setConfirmandoExclusao(true)
  }

  const fecharExclusao = useCallback(() => setConfirmandoExclusao(false), [])

  async function confirmarExclusao() {
    if (!premioExcluir) return
    const { id } = premioExcluir
    setMensagem(null)
    setExcluindo(true)
    try {
      await excluirPremio(id)
      setPremios((atuais) => atuais.filter((premio) => premio.id !== id))
      setMensagem({ variante: 'sucesso', texto: 'Prêmio excluído.' })
    } catch {
      setMensagem({ variante: 'erro', texto: ERRO_EXCLUSAO })
    } finally {
      setExcluindo(false)
      setConfirmandoExclusao(false)
    }
  }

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
    <>
      <FlatList
        testID="lista-premios"
        style={styles.pagina}
        contentContainerStyle={styles.conteudo}
        data={premios}
        keyExtractor={(premio) => premio.id}
        renderItem={({ item }) => (
          <CartaoPremio premio={item} onEditar={() => editar(item)} onExcluir={() => pedirExclusao(item)} />
        )}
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
            <Botao icone="mais" larguraTotal desabilitado={!servicos?.length} onPress={novoPremio}>
              Novo prêmio
            </Botao>
          </View>
        }
        ListEmptyComponent={servicos ? <EstadoVazio icone="estrela" titulo="Nenhum prêmio cadastrado." /> : undefined}
      />
      <PainelConfirmacao
        visivel={confirmandoExclusao}
        titulo="Excluir prêmio?"
        descricao="O prêmio deixa de aparecer para os clientes."
        detalhes={
          premioExcluir
            ? [
                { rotulo: 'Serviço', valor: premioExcluir.servico.nome },
                { rotulo: 'Desconto', valor: `${premioExcluir.desconto}%` },
                { rotulo: 'Pontos para resgate', valor: pontos(premioExcluir.pontosNecessarios) },
              ]
            : []
        }
        rotuloConfirmar="Excluir prêmio"
        varianteConfirmar="perigo"
        carregando={excluindo}
        textoCarregando="Excluindo…"
        aoConfirmar={confirmarExclusao}
        aoFechar={fecharExclusao}
      />
    </>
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
