import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, Alert, Linking, Platform, RefreshControl, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { GaleriaFotos } from '@/components/GaleriaFotos/GaleriaFotos'
import { MenuInferior, type OpcaoMenu } from '@/components/MenuInferior/MenuInferior'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import { useCargaDaTela } from '@/hooks/useCargaDaTela'
import type { MeuEstabelecimento } from '@/services/estabelecimentoService'
import { escolherFotosGaleria, type OrigemFoto } from '@/services/fotoAparelho'
import {
  GaleriaError,
  LIMITE_GALERIA,
  enviarFotosGaleria,
  listarFotosGaleria,
  mensagemLimiteGaleria,
  removerFotoGaleria,
  type FotoGaleria,
} from '@/services/galeriaService'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

const ERRO_CARGA = 'Não foi possível carregar as fotos. Tente novamente em instantes.'
const ERRO_SELECAO = 'Não foi possível usar as fotos escolhidas. Tente novamente.'
const ERRO_ENVIO = 'Não foi possível enviar as fotos.'
const ERRO_REMOCAO = 'Não foi possível remover a foto.'

type Remocao = {
  foto: FotoGaleria
  posicao: number
}

function avisarPermissaoNegada() {
  Alert.alert('Acesso à câmera negado', 'Para tirar a foto, libere o acesso à câmera nos ajustes do aparelho.', [
    { text: 'Agora não', style: 'cancel' },
    { text: 'Abrir ajustes', onPress: () => void Linking.openSettings() },
  ])
}

async function buscarFotos(estabelecimento: MeuEstabelecimento): Promise<FotoGaleria[]> {
  return listarFotosGaleria(estabelecimento.id)
}

export function FotosEstabelecimento() {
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
  } = useCargaDaTela(buscarFotos, ERRO_CARGA)

  const [menuAberto, setMenuAberto] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [paraRemover, setParaRemover] = useState<Remocao | null>(null)
  const [confirmandoRemocao, setConfirmandoRemocao] = useState(false)
  const [removendo, setRemovendo] = useState(false)
  const [erroRemocao, setErroRemocao] = useState<string>()
  const enviandoRef = useRef(false)
  const removendoRef = useRef(false)

  const fotos = dados ?? []
  const cheia = fotos.length >= LIMITE_GALERIA
  const carregado = !semEstabelecimento && estabelecimento && dados

  const fecharRemocao = useCallback(() => {
    setConfirmandoRemocao(false)
    setErroRemocao(undefined)
  }, [])

  function atualizarTela() {
    if (enviandoRef.current || removendoRef.current) return
    atualizar()
  }

  async function escolherEEnviar(origem: OrigemFoto) {
    if (!estabelecimento || enviandoRef.current) return
    const restantes = LIMITE_GALERIA - fotos.length
    if (restantes <= 0) {
      setMensagem({ variante: 'erro', texto: mensagemLimiteGaleria(fotos.length) })
      return
    }

    const resultado = await escolherFotosGaleria(origem, restantes)
    if (resultado.tipo === 'cancelado') return
    if (resultado.tipo === 'sem-permissao') {
      avisarPermissaoNegada()
      return
    }
    if (resultado.tipo === 'erro') {
      setMensagem({ variante: 'erro', texto: ERRO_SELECAO })
      return
    }

    if (fotos.length + resultado.fotos.length > LIMITE_GALERIA) {
      setMensagem({ variante: 'erro', texto: mensagemLimiteGaleria(fotos.length) })
      return
    }

    setMensagem(null)
    enviandoRef.current = true
    setEnviando(true)
    try {
      const atualizadas = await enviarFotosGaleria(estabelecimento.id, resultado.fotos)
      setDados(atualizadas)
      setMensagem({
        variante: 'sucesso',
        texto:
          resultado.fotos.length === 1
            ? 'Foto adicionada à galeria.'
            : `${resultado.fotos.length} fotos adicionadas à galeria.`,
      })
    } catch (erro) {
      setMensagem({
        variante: 'erro',
        texto: erro instanceof GaleriaError ? erro.message : ERRO_ENVIO,
      })
    } finally {
      enviandoRef.current = false
      setEnviando(false)
    }
  }

  function abrirRemocao(foto: FotoGaleria, posicao: number) {
    setMensagem(null)
    setErroRemocao(undefined)
    setParaRemover({ foto, posicao })
    setConfirmandoRemocao(true)
  }

  async function confirmarRemocao() {
    if (!paraRemover || !estabelecimento || removendoRef.current) return
    const { id } = paraRemover.foto
    removendoRef.current = true
    setRemovendo(true)
    setErroRemocao(undefined)
    try {
      await removerFotoGaleria(estabelecimento.id, id)
      setDados((atuais) => (atuais ? atuais.filter((foto) => foto.id !== id) : atuais))
      setConfirmandoRemocao(false)
      setMensagem({ variante: 'sucesso', texto: 'Foto removida da galeria.' })
    } catch (erro) {
      setErroRemocao(erro instanceof GaleriaError ? erro.message : ERRO_REMOCAO)
    } finally {
      removendoRef.current = false
      setRemovendo(false)
    }
  }

  const opcoesMenu: OpcaoMenu[] = [
    ...(Platform.OS === 'web' ? [] : [{ rotulo: 'Tirar foto', aoEscolher: () => void escolherEEnviar('camera') }]),
    { rotulo: 'Escolher da galeria', aoEscolher: () => void escolherEEnviar('galeria') },
  ]

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando fotos" />
      </View>
    )
  }

  if (semEstabelecimento) {
    return (
      <View style={styles.centro}>
        <EstadoVazio
          icone="loja"
          titulo="Nenhum estabelecimento vinculado"
          descricao="Você ainda não possui um estabelecimento cadastrado."
        />
      </View>
    )
  }

  if (!carregado) {
    return (
      <ScrollView
        testID="fotos-estabelecimento"
        style={styles.pagina}
        contentContainerStyle={styles.conteudo}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizarTela} colors={[cores.coral]} tintColor={cores.coral} />}
      >
        <Alerta variante="erro">{ERRO_CARGA}</Alerta>
        <Botao
          variante="secundario"
          larguraTotal
          carregando={atualizando}
          textoCarregando="Carregando…"
          onPress={atualizarTela}
        >
          Tentar novamente
        </Botao>
      </ScrollView>
    )
  }

  return (
    <>
      <ScrollView
        testID="fotos-estabelecimento"
        style={styles.pagina}
        contentContainerStyle={styles.conteudo}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizarTela} colors={[cores.coral]} tintColor={cores.coral} />}
      >
        <Text style={styles.subtitulo}>
          As fotos da galeria aparecem na página do estabelecimento. Limite de {LIMITE_GALERIA} fotos.
        </Text>

        {mensagem && <Alerta variante={mensagem.variante}>{mensagem.texto}</Alerta>}

        <Botao
          icone="camera"
          larguraTotal
          carregando={enviando}
          textoCarregando="Enviando fotos…"
          desabilitado={cheia || removendo}
          onPress={() => setMenuAberto(true)}
        >
          Adicionar fotos
        </Botao>

        <Text accessibilityLiveRegion="polite" style={styles.contador}>
          {fotos.length} de {LIMITE_GALERIA} fotos
        </Text>

        <Text style={styles.dica}>
          {cheia
            ? 'A galeria está completa. Remova uma foto para adicionar outra.'
            : 'Você pode escolher várias fotos de uma vez. JPG, PNG ou WebP, até 2 MB cada. As fotos são salvas na hora.'}
        </Text>

        {fotos.length === 0 ? (
          <EstadoVazio
            icone="imagem"
            titulo="Nenhuma foto na galeria"
            descricao="Adicione fotos do espaço para os clientes conhecerem o estabelecimento."
          />
        ) : (
          <GaleriaFotos
            estabelecimentoId={estabelecimento.id}
            fotos={fotos}
            desabilitado={enviando || removendo}
            aoRemover={abrirRemocao}
          />
        )}
      </ScrollView>

      <MenuInferior visivel={menuAberto} aoFechar={() => setMenuAberto(false)} opcoes={opcoesMenu} />

      <PainelConfirmacao
        visivel={confirmandoRemocao}
        titulo="Remover foto?"
        descricao={
          paraRemover ? (
            <>
              Deseja remover a <Text style={styles.negrito}>foto {paraRemover.posicao}</Text> da galeria? Ela deixa de
              aparecer na página do estabelecimento.
            </>
          ) : (
            ''
          )
        }
        detalhes={[]}
        erro={erroRemocao}
        rotuloConfirmar="Remover"
        varianteConfirmar="perigo"
        carregando={removendo}
        textoCarregando="Removendo…"
        aoConfirmar={() => void confirmarRemocao()}
        aoFechar={fecharRemocao}
      />
    </>
  )
}

const useEstilos = criarEstilos((cores) => ({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: espacos.lg,
    backgroundColor: cores.fundo,
  },
  pagina: {
    backgroundColor: cores.fundo,
  },
  conteudo: {
    flexGrow: 1,
    gap: espacos.md,
    padding: espacos.md,
    paddingBottom: espacos.xl,
  },
  subtitulo: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
    textAlign: 'center',
  },
  contador: {
    fontFamily: fontes.negrito,
    fontSize: 18,
    color: cores.texto,
    textAlign: 'center',
    marginTop: espacos.xs,
  },
  dica: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
    textAlign: 'center',
    marginBottom: espacos.xs,
  },
  negrito: {
    fontFamily: fontes.seminegrito,
    color: cores.texto,
  },
}))
