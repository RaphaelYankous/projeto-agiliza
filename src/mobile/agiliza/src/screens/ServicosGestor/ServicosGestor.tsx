import { useCallback, useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import { PainelInferior } from '@/components/PainelInferior/PainelInferior'
import { ServiceCard } from '@/components/ServiceCard/ServiceCard'
import { ServiceForm } from '@/components/ServiceForm/ServiceForm'
import { useCargaDaTela } from '@/hooks/useCargaDaTela'
import type { MeuEstabelecimento } from '@/services/estabelecimentoService'
import {
  ServicoError,
  atualizarServico,
  cadastrarServico,
  excluirServico,
  listarServicos,
  type DadosServico,
  type ServicoDaLista,
} from '@/services/servicosService'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

const ERRO_CARGA = 'Não foi possível carregar os serviços agora. Tente novamente em instantes.'
const ERRO_INESPERADO = 'Ocorreu um erro inesperado. Tente novamente.'

async function buscarServicos(estabelecimento: MeuEstabelecimento) {
  return listarServicos(estabelecimento.id)
}

function avisoDePremios(quantidade: number, styles: ReturnType<typeof useEstilos>) {
  if (quantidade <= 0) return undefined
  const vinculo = quantidade === 1 ? 'prêmio de fidelidade vinculado' : 'prêmios de fidelidade vinculados'
  const verbo = quantidade === 1 ? 'será excluído' : 'serão excluídos'
  return (
    <>
      Este serviço possui{' '}
      <Text style={styles.negrito}>
        {quantidade} {vinculo}
      </Text>
      , que também {verbo} junto com o serviço.
    </>
  )
}

export function ServicosGestor() {
  const styles = useEstilos()
  const cores = useCores()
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
  } = useCargaDaTela(buscarServicos, ERRO_CARGA)
  const [formVisivel, setFormVisivel] = useState(false)
  const [formSessao, setFormSessao] = useState(0)
  const [servicoEditando, setServicoEditando] = useState<ServicoDaLista | null>(null)
  const [servicoExcluir, setServicoExcluir] = useState<ServicoDaLista | null>(null)
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)
  const [excluindo, setExcluindo] = useState(false)
  const servicos = dados ?? []

  function abrirFormulario() {
    setServicoEditando(null)
    setMensagem(null)
    setFormSessao((sessao) => sessao + 1)
    setFormVisivel(true)
  }

  function editar(id: string) {
    const alvo = servicos.find((item) => item.id === id) ?? null
    setServicoEditando(alvo)
    setMensagem(null)
    setFormSessao((sessao) => sessao + 1)
    setFormVisivel(true)
  }

  async function aoSalvar(dadosDoServico: DadosServico): Promise<void> {
    if (!estabelecimento) return
    if (servicoEditando) {
      await atualizarServico(estabelecimento.id, servicoEditando.id, dadosDoServico)
      const id = servicoEditando.id
      setDados((atuais) => atuais?.map((item) => (item.id === id ? { ...item, ...dadosDoServico } : item)) ?? null)
      setMensagem({ variante: 'sucesso', texto: `Serviço ${dadosDoServico.nome} atualizado com sucesso.` })
    } else {
      const criado = await cadastrarServico(estabelecimento.id, dadosDoServico)
      setDados((atuais) => [{ ...criado, quantidadePremios: 0 }, ...(atuais ?? [])])
      setMensagem({ variante: 'sucesso', texto: `Serviço ${dadosDoServico.nome} cadastrado com sucesso.` })
    }
    setFormVisivel(false)
  }

  function pedirExclusao(id: string) {
    const alvo = servicos.find((item) => item.id === id) ?? null
    if (!alvo) return
    setServicoExcluir(alvo)
    setConfirmandoExclusao(true)
  }

  const fecharExclusao = useCallback(() => setConfirmandoExclusao(false), [])

  async function confirmarExclusao() {
    if (!servicoExcluir || !estabelecimento) return
    const { id, nome } = servicoExcluir
    setMensagem(null)
    setExcluindo(true)
    try {
      await excluirServico(estabelecimento.id, id)
      setDados((atuais) => atuais?.filter((item) => item.id !== id) ?? null)
      setMensagem({ variante: 'sucesso', texto: `Serviço ${nome} excluído com sucesso.` })
    } catch (erro) {
      setMensagem({ variante: 'erro', texto: erro instanceof ServicoError ? erro.message : ERRO_INESPERADO })
    } finally {
      setExcluindo(false)
      setConfirmandoExclusao(false)
    }
  }

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando serviços" />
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

  return (
    <>
      <FlatList
        testID="lista-servicos"
        style={styles.pagina}
        contentContainerStyle={styles.conteudo}
        data={servicos}
        keyExtractor={(servico) => servico.id}
        renderItem={({ item }) => (
          <ServiceCard servico={item} aoEditar={editar} aoExcluir={pedirExclusao} />
        )}
        ItemSeparatorComponent={Separador}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />}
        ListHeaderComponent={
          <View style={styles.cabecalho}>
            <Text style={styles.titulo}>Serviços</Text>
            <Text style={styles.subtitulo}>Gerencie os serviços e catálogo do seu estabelecimento.</Text>
            {mensagem && <Alerta variante={mensagem.variante}>{mensagem.texto}</Alerta>}
            <Botao larguraTotal onPress={abrirFormulario}>
              Cadastrar novo serviço
            </Botao>
          </View>
        }
        ListEmptyComponent={
          <EstadoVazio
            icone="tesoura"
            titulo="Nenhum serviço cadastrado"
            descricao="Cadastre o primeiro serviço do seu estabelecimento."
          />
        }
      />
      <PainelInferior visivel={formVisivel} aoFechar={() => setFormVisivel(false)}>
        <ServiceForm
          key={formSessao}
          servico={servicoEditando}
          aoFechar={() => setFormVisivel(false)}
          aoSalvar={aoSalvar}
        />
      </PainelInferior>
      <PainelConfirmacao
        visivel={confirmandoExclusao}
        titulo="Excluir serviço"
        descricao={
          servicoExcluir ? (
            <>
              Deseja excluir <Text style={styles.negrito}>{servicoExcluir.nome}</Text>? Ele deixa de aparecer no catálogo
              e nos serviços dos profissionais. Serviços com agendamentos vinculados não podem ser excluídos.
            </>
          ) : (
            ''
          )
        }
        detalhes={[]}
        aviso={servicoExcluir ? avisoDePremios(servicoExcluir.quantidadePremios, styles) : undefined}
        rotuloConfirmar="Excluir"
        varianteConfirmar="perigo"
        botoesEmLinha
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
    gap: espacos.sm,
    alignItems: 'center',
    marginBottom: espacos.md,
  },
  titulo: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.texto,
    textAlign: 'center',
  },
  subtitulo: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
    textAlign: 'center',
    marginBottom: espacos.sm,
  },
  negrito: {
    fontFamily: fontes.seminegrito,
  },
  separador: {
    height: 12,
  },
}))
