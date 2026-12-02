import { router, useLocalSearchParams } from 'expo-router'
import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import { useCargaDaTela } from '@/hooks/useCargaDaTela'
import { listarServicos, type MeuEstabelecimento } from '@/services/estabelecimentoService'
import {
  ProfissionalError,
  excluirProfissional,
  listarProfissionais,
  type ProfissionalDaLista,
} from '@/services/profissionaisService'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { CartaoProfissional } from './CartaoProfissional'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

const ERRO_CARGA = 'Não foi possível carregar os profissionais agora. Tente novamente em instantes.'
const ERRO_INESPERADO = 'Ocorreu um erro inesperado. Tente novamente.'

function nomeCompleto(profissional: ProfissionalDaLista) {
  return `${profissional.nome} ${profissional.sobrenome}`
}

async function buscarProfissionaisEServicos(estabelecimento: MeuEstabelecimento) {
  const [profissionais, servicos] = await Promise.all([
    listarProfissionais(estabelecimento.id),
    listarServicos(estabelecimento.id),
  ])
  return { profissionais, servicos }
}

export function ProfissionaisGestor() {
  const styles = useEstilos()
  const cores = useCores()
  const { aviso } = useLocalSearchParams<{ aviso?: string }>()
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
  } = useCargaDaTela(buscarProfissionaisEServicos, ERRO_CARGA)
  const [avisoAnterior, setAvisoAnterior] = useState<string>()
  const [profissionalExcluir, setProfissionalExcluir] = useState<ProfissionalDaLista | null>(null)
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)
  const [excluindo, setExcluindo] = useState(false)

  if (aviso !== avisoAnterior) {
    setAvisoAnterior(aviso)
    if (aviso) setMensagem({ variante: 'sucesso', texto: aviso })
  }

  useEffect(() => {
    if (aviso) router.setParams({ aviso: undefined })
  }, [aviso])

  function abrirCadastro() {
    if (!estabelecimento) return
    router.push({ pathname: '/gestor/profissionais/novo', params: { estabelecimentoId: estabelecimento.id } })
  }

  function abrirHorarios(profissional: ProfissionalDaLista) {
    router.push({
      pathname: '/gestor/profissionais/[id]/horarios',
      params: { id: profissional.id, nome: nomeCompleto(profissional) },
    })
  }

  function abrirEdicao(profissional: ProfissionalDaLista) {
    if (!estabelecimento) return
    router.push({
      pathname: '/gestor/profissionais/[id]',
      params: { id: profissional.id, estabelecimentoId: estabelecimento.id },
    })
  }

  function pedirExclusao(profissional: ProfissionalDaLista) {
    setProfissionalExcluir(profissional)
    setConfirmandoExclusao(true)
  }

  const fecharExclusao = useCallback(() => setConfirmandoExclusao(false), [])

  async function confirmarExclusao() {
    if (!profissionalExcluir || !estabelecimento) return
    const { id } = profissionalExcluir
    setMensagem(null)
    setExcluindo(true)
    try {
      await excluirProfissional(estabelecimento.id, id)
      setDados(
        (atuais) =>
          atuais && { ...atuais, profissionais: atuais.profissionais.filter((profissional) => profissional.id !== id) },
      )
      setMensagem({
        variante: 'sucesso',
        texto: `Profissional ${nomeCompleto(profissionalExcluir)} excluído com sucesso.`,
      })
    } catch (erro) {
      setMensagem({ variante: 'erro', texto: erro instanceof ProfissionalError ? erro.message : ERRO_INESPERADO })
    } finally {
      setExcluindo(false)
      setConfirmandoExclusao(false)
    }
  }

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando profissionais" />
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

  const servicos = dados?.servicos
  const semServicos = servicos?.length === 0

  return (
    <>
      <FlatList
        testID="lista-profissionais"
        style={styles.pagina}
        contentContainerStyle={styles.conteudo}
        data={dados?.profissionais ?? []}
        keyExtractor={(profissional) => profissional.id}
        renderItem={({ item }) => (
          <CartaoProfissional
            profissional={item}
            aoAbrirHorarios={abrirHorarios}
            aoEditar={abrirEdicao}
            aoExcluir={pedirExclusao}
          />
        )}
        ItemSeparatorComponent={Separador}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />}
        ListHeaderComponent={
          <View style={styles.cabecalho}>
            <Text style={styles.subtitulo}>Gerencie a equipe do seu estabelecimento.</Text>
            {mensagem && <Alerta variante={mensagem.variante}>{mensagem.texto}</Alerta>}
            <Botao icone="mais" larguraTotal desabilitado={!servicos?.length} onPress={abrirCadastro}>
              Cadastrar profissional
            </Botao>
            {semServicos && (
              <Alerta variante="informacao">
                Cadastre um serviço antes de cadastrar um profissional. Cada profissional atende pelo menos um serviço
                do estabelecimento.
              </Alerta>
            )}
          </View>
        }
        ListEmptyComponent={
          servicos ? (
            <EstadoVazio
              icone="pessoas"
              titulo="Nenhum profissional cadastrado"
              descricao={semServicos ? undefined : 'Cadastre o primeiro profissional da sua equipe.'}
            />
          ) : undefined
        }
      />
      <PainelConfirmacao
        visivel={confirmandoExclusao}
        titulo="Excluir profissional?"
        descricao="O profissional perde o acesso ao sistema e deixa de aparecer na lista. O histórico de atendimentos é mantido."
        detalhes={
          profissionalExcluir
            ? [
                { rotulo: 'Nome', valor: nomeCompleto(profissionalExcluir) },
                { rotulo: 'E-mail', valor: profissionalExcluir.email },
              ]
            : []
        }
        rotuloConfirmar="Excluir profissional"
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
  subtitulo: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  separador: {
    height: 12,
  },
}))
