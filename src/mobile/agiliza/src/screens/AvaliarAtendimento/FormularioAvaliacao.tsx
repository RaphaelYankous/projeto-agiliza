import { useRef, useState, type ComponentRef, type ReactNode } from 'react'
import { Text, View } from 'react-native'
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Alerta } from '@/components/Alerta/Alerta'
import { AnexoFoto } from '@/components/AnexoFoto/AnexoFoto'
import { Botao } from '@/components/Botao/Botao'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { SeletorEstrelas } from '@/components/SeletorEstrelas/SeletorEstrelas'
import {
  AvaliacaoError,
  COMENTARIO_MAXIMO,
  enviarAvaliacao,
  type DadosAvaliacao,
} from '@/services/avaliacoesService'
import type { FotoEscolhida } from '@/services/fotoAparelho'
import { espacos, fontes } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

type FormularioAvaliacaoProps = {
  agendamentoId: string
  resumo: ReactNode
  aoEnviar: (dados: DadosAvaliacao) => void
  aoJaAvaliado: () => void
}

const ALTURA_RODAPE = 80

export function FormularioAvaliacao({
  agendamentoId,
  resumo,
  aoEnviar,
  aoJaAvaliado,
}: FormularioAvaliacaoProps) {
  const styles = useEstilos()
  const rolagemRef = useRef<ComponentRef<typeof KeyboardAwareScrollView>>(null)
  const { bottom } = useSafeAreaInsets()
  const [nota, setNota] = useState(0)
  const [comentario, setComentario] = useState('')
  const [foto, setFoto] = useState<FotoEscolhida>()
  const [erroNota, setErroNota] = useState<string>()
  const [erroFoto, setErroFoto] = useState<string>()
  const [erroEnvio, setErroEnvio] = useState<string>()
  const [enviando, setEnviando] = useState(false)

  async function enviar() {
    if (enviando) return

    if (nota === 0) {
      setErroNota('Escolha uma nota de 1 a 5.')
      rolagemRef.current?.scrollTo({ y: 0 })
      return
    }

    setEnviando(true)
    setErroEnvio(undefined)
    setErroFoto(undefined)
    try {
      const dados: DadosAvaliacao = { nota, comentario, foto }
      await enviarAvaliacao(agendamentoId, dados)
      aoEnviar(dados)
    } catch (erro) {
      if (erro instanceof AvaliacaoError && erro.conflito) {
        aoJaAvaliado()
        return
      }
      if (erro instanceof AvaliacaoError && erro.campo === 'foto') {
        setErroFoto(erro.message)
        setFoto(undefined)
        setEnviando(false)
        return
      }
      setErroEnvio(
        erro instanceof AvaliacaoError
          ? erro.message
          : 'Ocorreu um erro inesperado. Tente novamente.',
      )
      setEnviando(false)
    }
  }

  return (
    <View style={styles.pagina}>
      <KeyboardAwareScrollView
        ref={rolagemRef}
        contentContainerStyle={[
          styles.conteudo,
          { paddingBottom: ALTURA_RODAPE + bottom + espacos.md },
        ]}
        bottomOffset={ALTURA_RODAPE + espacos.md}
        keyboardShouldPersistTaps="handled"
      >
        {resumo}

        <View style={styles.secaoEstrelas}>
          <Text style={styles.pergunta}>Como foi seu atendimento?</Text>
          <SeletorEstrelas
            rotulo="Como foi seu atendimento?"
            valor={nota}
            erro={erroNota}
            desabilitado={enviando}
            aoMudar={(nova) => {
              setNota(nova)
              setErroNota(undefined)
            }}
          />
        </View>

        <View style={styles.grupoComentario}>
          <CampoTexto
            rotulo="Deixe um comentário (opcional)"
            placeholder="Conte como foi sua experiência..."
            multiline
            numberOfLines={5}
            maxLength={COMENTARIO_MAXIMO}
            value={comentario}
            onChangeText={setComentario}
            editable={!enviando}
          />
          <Text style={styles.contador}>
            {comentario.length}/{COMENTARIO_MAXIMO}
          </Text>
        </View>

        <AnexoFoto
          foto={foto}
          erro={erroFoto}
          desabilitado={enviando}
          aoEscolher={(escolhida) => {
            setFoto(escolhida)
            setErroFoto(undefined)
          }}
          aoRemover={() => {
            setFoto(undefined)
            setErroFoto(undefined)
          }}
          aoFalhar={(mensagem) => {
            setErroFoto(mensagem)
            setFoto(undefined)
          }}
        />

        {erroEnvio && <Alerta variante="erro">{erroEnvio}</Alerta>}
      </KeyboardAwareScrollView>

      <KeyboardStickyView
        testID="rodape-formulario"
        offset={{ opened: bottom }}
        style={[styles.rodape, { paddingBottom: espacos.md + bottom }]}
      >
        <Botao
          larguraTotal
          carregando={enviando}
          textoCarregando="Enviando…"
          onPress={() => void enviar()}
        >
          Enviar avaliação
        </Botao>
      </KeyboardStickyView>
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  pagina: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  conteudo: {
    gap: espacos.lg,
    padding: espacos.md,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  secaoEstrelas: {
    alignItems: 'center',
    gap: espacos.sm,
    paddingVertical: espacos.xs,
  },
  pergunta: {
    fontFamily: fontes.negrito,
    fontSize: 18,
    color: cores.texto,
    textAlign: 'center',
  },
  grupoComentario: {
    gap: espacos.xs,
  },
  contador: {
    alignSelf: 'flex-end',
    fontFamily: fontes.regular,
    fontSize: 12,
    color: cores.textoSuave,
  },
  rodape: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: espacos.md,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
}))
