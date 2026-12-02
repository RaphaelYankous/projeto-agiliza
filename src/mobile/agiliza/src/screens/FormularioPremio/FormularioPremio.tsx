import { router } from 'expo-router'
import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { ListaOpcoes } from '@/components/ListaOpcoes/ListaOpcoes'
import { listarServicos, type Servico } from '@/services/estabelecimentoService'
import { PremioRepetidoError, atualizarPremio, criarPremio } from '@/services/premiosService'
import { espacos } from '@/styles/tema'
import { formatarPreco } from '@/utils/formatacao'
import { somenteDigitos } from '@/utils/mascaras'
import { validarPremio, type CamposPremio, type ErrosPremio } from './validacaoPremio'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

export type PremioEmEdicao = {
  id: string
  servicoId: string
  desconto: number
  pontos: number
}

type FormularioPremioProps = {
  estabelecimentoId: string
  premio?: PremioEmEdicao
}

const ERRO_CARGA = 'Não foi possível carregar os serviços agora. Tente novamente em instantes.'
const ERRO_SALVAR = 'Não foi possível salvar o prêmio agora. Tente novamente em instantes.'
const ALTURA_RODAPE = 80

export function FormularioPremio({ estabelecimentoId, premio }: FormularioPremioProps) {
  const styles = useEstilos()
  const cores = useCores()
  const rolagemRef = useRef<ComponentRef<typeof KeyboardAwareScrollView>>(null)
  const { bottom } = useSafeAreaInsets()
  const [servicos, setServicos] = useState<Servico[] | null>(null)
  const [erroCarga, setErroCarga] = useState(false)
  const [campos, setCampos] = useState<CamposPremio>({
    servicoId: premio?.servicoId,
    desconto: premio ? String(premio.desconto) : '',
    pontos: premio ? String(premio.pontos) : '',
  })
  const [erros, setErros] = useState<ErrosPremio>({})
  const [erroServidor, setErroServidor] = useState(false)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    listarServicos(estabelecimentoId)
      .then(setServicos)
      .catch(() => setErroCarga(true))
  }, [estabelecimentoId])

  function alterar(campo: keyof CamposPremio, valor: string) {
    setCampos((atuais) => ({ ...atuais, [campo]: valor }))
    if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  async function salvar() {
    if (enviando) return
    setErroServidor(false)

    const novosErros = validarPremio(campos)
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    const dados = {
      servicoId: campos.servicoId!,
      desconto: Number(campos.desconto),
      pontosNecessarios: Number(campos.pontos),
    }

    setEnviando(true)
    try {
      if (premio) await atualizarPremio(premio.id, dados)
      else await criarPremio(dados)
      router.dismissTo({ pathname: '/gestor/fidelidade', params: { salvo: premio ? 'editado' : 'criado' } })
    } catch (erro) {
      if (erro instanceof PremioRepetidoError) {
        setErros({ desconto: 'Já existe um prêmio com este desconto para este serviço.' })
      } else {
        setErroServidor(true)
        rolagemRef.current?.scrollTo({ y: 0 })
      }
    } finally {
      setEnviando(false)
    }
  }

  if (!servicos && !erroCarga) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando serviços" />
      </View>
    )
  }

  return (
    <View style={styles.pagina}>
      <KeyboardAwareScrollView
        ref={rolagemRef}
        contentContainerStyle={[styles.conteudo, { paddingBottom: ALTURA_RODAPE + bottom + espacos.md }]}
        bottomOffset={ALTURA_RODAPE + espacos.md}
        keyboardShouldPersistTaps="handled"
      >
        {erroCarga && <Alerta variante="erro">{ERRO_CARGA}</Alerta>}
        {erroServidor && <Alerta variante="erro">{ERRO_SALVAR}</Alerta>}

        {servicos && (
          <>
            <ListaOpcoes
              rotulo="Serviço"
              opcoes={servicos.map((servico) => ({
                valor: servico.id,
                rotulo: servico.nome,
                detalhe: formatarPreco(servico.preco),
              }))}
              valor={campos.servicoId}
              aoAlterar={(valor) => alterar('servicoId', valor)}
              erro={erros.servicoId}
            />
            <CampoTexto
              rotulo="Desconto (%)"
              placeholder="De 1 a 100"
              sufixo="%"
              keyboardType="number-pad"
              maxLength={3}
              value={campos.desconto}
              onChangeText={(texto) => alterar('desconto', somenteDigitos(texto))}
              erro={erros.desconto}
            />
            <CampoTexto
              rotulo="Pontos para resgate"
              sufixo="pts"
              keyboardType="number-pad"
              maxLength={9}
              value={campos.pontos}
              onChangeText={(texto) => alterar('pontos', somenteDigitos(texto))}
              erro={erros.pontos}
            />
          </>
        )}
      </KeyboardAwareScrollView>

      <KeyboardStickyView
        testID="rodape-formulario"
        offset={{ opened: bottom }}
        style={[styles.rodape, { paddingBottom: espacos.md + bottom }]}
      >
        <Botao
          larguraTotal
          carregando={enviando}
          textoCarregando="Salvando…"
          desabilitado={!servicos}
          onPress={salvar}
        >
          {premio ? 'Salvar alterações' : 'Salvar prêmio'}
        </Botao>
      </KeyboardStickyView>
    </View>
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
    flex: 1,
    backgroundColor: cores.fundo,
  },
  conteudo: {
    gap: 20,
    padding: espacos.md,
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
