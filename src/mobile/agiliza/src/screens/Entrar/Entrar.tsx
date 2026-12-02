import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Text, View, type TextInputInstance } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { LayoutAutenticacao } from '@/components/LayoutAutenticacao/LayoutAutenticacao'
import { RodapeLink } from '@/components/RodapeLink/RodapeLink'
import { useAuth } from '@/contexts/AuthContext'
import { LoginError, entrar } from '@/services/authService'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { validarEmail, validarObrigatorio } from '@/utils/validacao'
import { criarEstilos } from '@/styles/criarEstilos'

type Campos = { email: string; senha: string }
type Erros = Partial<Record<keyof Campos, string>>

function validar(campos: Campos): Erros {
  const erros: Erros = {
    email: validarEmail(campos.email),
    senha: validarObrigatorio(campos.senha),
  }
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem)) as Erros
}

const MENSAGEM_INESPERADA = 'Ocorreu um erro inesperado. Tente novamente.'
const MENSAGEM_SESSAO_EXPIRADA = 'Sua sessão expirou. Entre novamente.'
const MENSAGEM_CONTA_CRIADA = 'Conta criada com sucesso! Entre com seu e-mail e senha.'

export function Entrar() {
  const styles = useEstilos()
  const { entrar: iniciarSessao, sessaoExpirada } = useAuth()
  const { contaCriada } = useLocalSearchParams<{ contaCriada?: string }>()
  const senhaRef = useRef<TextInputInstance>(null)
  const [campos, setCampos] = useState<Campos>({ email: '', senha: '' })
  const [erros, setErros] = useState<Erros>({})
  const [erroServidor, setErroServidor] = useState<string>()
  const [avisoSessaoExpirada, setAvisoSessaoExpirada] = useState(sessaoExpirada)
  const [avisoContaCriada, setAvisoContaCriada] = useState(!!contaCriada)
  const [contaCriadaAnterior, setContaCriadaAnterior] = useState(contaCriada)
  const [enviando, setEnviando] = useState(false)

  if (contaCriada !== contaCriadaAnterior) {
    setContaCriadaAnterior(contaCriada)
    if (contaCriada) setAvisoContaCriada(true)
  }

  useEffect(() => {
    if (contaCriada) router.setParams({ contaCriada: undefined })
  }, [contaCriada])

  useFocusEffect(useCallback(() => () => setAvisoContaCriada(false), []))

  const aoAlterar = (campo: keyof Campos) => (valor: string) => {
    setCampos((atuais) => ({ ...atuais, [campo]: valor }))
    if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  const mostrarErroServidor = (mensagem: string) => {
    setErroServidor(mensagem)
    setAvisoSessaoExpirada(false)
    setAvisoContaCriada(false)
  }

  const aoEnviar = async () => {
    if (enviando) return
    setErroServidor(undefined)

    const novosErros = validar(campos)
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    setEnviando(true)
    try {
      const token = await entrar(campos.email, campos.senha)
      if (!(await iniciarSessao(token))) mostrarErroServidor(MENSAGEM_INESPERADA)
    } catch (erro) {
      mostrarErroServidor(erro instanceof LoginError ? erro.message : MENSAGEM_INESPERADA)
      setCampos((atuais) => ({ ...atuais, senha: '' }))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <LayoutAutenticacao titulo="Entrar">
      <View style={styles.formulario}>
        {avisoContaCriada && <Alerta variante="sucesso">{MENSAGEM_CONTA_CRIADA}</Alerta>}
        {avisoSessaoExpirada && <Alerta variante="erro">{MENSAGEM_SESSAO_EXPIRADA}</Alerta>}
        {erroServidor && <Alerta variante="erro">{erroServidor}</Alerta>}

        <CampoTexto
          rotulo="E-mail"
          placeholder="seuemail@exemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => senhaRef.current?.focus()}
          value={campos.email}
          onChangeText={aoAlterar('email')}
          erro={erros.email}
        />
        <CampoTexto
          ref={senhaRef}
          rotulo="Senha"
          senha
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={aoEnviar}
          value={campos.senha}
          onChangeText={aoAlterar('senha')}
          erro={erros.senha}
        />

        <Text
          style={styles.esqueceuSenha}
          accessibilityRole="link"
          accessibilityState={{ disabled: true }}
        >
          Esqueceu a senha?
        </Text>

        <Botao larguraTotal carregando={enviando} textoCarregando="Entrando…" onPress={aoEnviar}>
          Entrar
        </Botao>

        <Text style={styles.separador}>ou</Text>

        <RodapeLink texto="Novo por aqui?" rotuloLink="Criar conta" href="/cadastro" />
      </View>
    </LayoutAutenticacao>
  )
}

const useEstilos = criarEstilos((cores) => ({
  formulario: {
    gap: 20,
  },
  esqueceuSenha: {
    marginTop: -espacos.sm,
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  separador: {
    marginVertical: -espacos.xs,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
    textAlign: 'center',
  },
}))
