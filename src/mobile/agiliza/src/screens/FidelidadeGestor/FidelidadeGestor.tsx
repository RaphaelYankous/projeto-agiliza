import { router, useLocalSearchParams } from 'expo-router'
import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { BotaoIcone } from '@/components/BotaoIcone/BotaoIcone'
import { CartaoPremio } from '@/components/CartaoPremio/CartaoPremio'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import { useCargaDaTela } from '@/hooks/useCargaDaTela'
import { listarServicos, type MeuEstabelecimento } from '@/services/estabelecimentoService'
import { excluirPremio, listarPremios, type Premio } from '@/services/premiosService'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { descontoPorExtenso, pontos } from '@/utils/formatoPremio'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

const ERRO_CARGA = 'Não foi possível carregar os prêmios agora. Tente novamente em instantes.'
const ERRO_EXCLUSAO = 'Não foi possível excluir o prêmio agora. Tente novamente em instantes.'

const MENSAGENS_SALVO: Record<string, string> = {
  criado: 'Prêmio cadastrado.',
  editado: 'Prêmio atualizado.',
}

async function buscarPremiosEServicos(estabelecimento: MeuEstabelecimento) {
  const [premios, servicos] = await Promise.all([listarPremios(), listarServicos(estabelecimento.id)])
  return { premios, servicos }
}

function descricaoDoPremio(premio: Premio) {
  return `${descontoPorExtenso(premio.desconto)}, ${premio.servico.nome}`
}

export function FidelidadeGestor() {
  const styles = useEstilos()
  const cores = useCores()
  const { salvo } = useLocalSearchParams<{ salvo?: string }>()
  const {
    carregando,
    atualizando,
    semEstabelecimento,
    estabelecimento,
    dados,
    setDados,
    mensagem,
    setMensagem,
    atualizar,
  } = useCargaDaTela(buscarPremiosEServicos, ERRO_CARGA)
  const [salvoAnterior, setSalvoAnterior] = useState<string>()
  const [premioExcluir, setPremioExcluir] = useState<Premio | null>(null)
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)
  const [excluindo, setExcluindo] = useState(false)
  const premios = dados?.premios ?? []
  const servicos = dados?.servicos ?? null
  const fidelidade = estabelecimento?.fidelidade ?? true

  if (salvo !== salvoAnterior) {
    setSalvoAnterior(salvo)
    if (salvo && MENSAGENS_SALVO[salvo]) setMensagem({ variante: 'sucesso', texto: MENSAGENS_SALVO[salvo] })
  }

  useEffect(() => {
    if (salvo) router.setParams({ salvo: undefined })
  }, [salvo])

  function novoPremio() {
    if (!estabelecimento) return
    router.push({ pathname: '/gestor/premios/novo', params: { estabelecimentoId: estabelecimento.id } })
  }

  function editar(premio: Premio) {
    if (!estabelecimento) return
    router.push({
      pathname: '/gestor/premios/[id]',
      params: {
        id: premio.id,
        estabelecimentoId: estabelecimento.id,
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
      setDados((atuais) => atuais && { ...atuais, premios: atuais.premios.filter((premio) => premio.id !== id) })
      setMensagem({ variante: 'sucesso', texto: 'Prêmio excluído.' })
    } catch {
      setMensagem({ variante: 'erro', texto: ERRO_EXCLUSAO })
    } finally {
      setExcluindo(false)
      setConfirmandoExclusao(false)
    }
  }

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando prêmios" />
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
          <CartaoPremio
            premio={item}
            acao={
              <>
                <BotaoIcone icone="lapis" rotulo={`Editar prêmio ${descricaoDoPremio(item)}`} onPress={() => editar(item)} />
                <BotaoIcone
                  icone="lixeira"
                  rotulo={`Excluir prêmio ${descricaoDoPremio(item)}`}
                  variante="perigo"
                  onPress={() => pedirExclusao(item)}
                />
              </>
            }
          />
        )}
        ItemSeparatorComponent={Separador}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />}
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
  const styles = useEstilos()
  return <View style={styles.separador} />
}

const useEstilos = criarEstilos((cores) => ({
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
}))
