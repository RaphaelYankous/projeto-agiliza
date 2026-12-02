import { useRef, useState, type ComponentRef } from 'react'
import { View, type TextInputInstance } from 'react-native'
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Alerta } from '@/components/Alerta/Alerta'
import { iniciaisDe } from '@/components/Avatar/Avatar'
import { Botao } from '@/components/Botao/Botao'
import { CampoFoto } from '@/components/CampoFoto/CampoFoto'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { useRolagemAteErro } from '@/hooks/useRolagemAteErro'
import type { FotoEscolhida } from '@/services/fotoAparelho'
import { ClienteError, type DadosEdicaoCliente } from '@/services/perfilClienteService'
import { espacos } from '@/styles/tema'
import { mascararCpf, mascararTelefone } from '@/utils/mascaras'
import { validarEmail, validarObrigatorio, validarTelefone } from '@/utils/validacao'
import { criarEstilos } from '@/styles/criarEstilos'

export type ValoresIniciaisCliente = Omit<DadosEdicaoCliente, 'foto'> & { cpf: string }

type Campos = Omit<DadosEdicaoCliente, 'foto'>
type CampoComErro = keyof Campos | 'foto'
type Erros = Partial<Record<CampoComErro, string>>

type FormularioClienteProps = {
  valoresIniciais: ValoresIniciaisCliente
  fotoAtual?: string | null
  aoEnviar: (valores: DadosEdicaoCliente) => Promise<void>
}

const ORDEM_DOS_CAMPOS: CampoComErro[] = ['foto', 'nome', 'sobrenome', 'email', 'telefone']
const MENSAGEM_INESPERADA = 'Ocorreu um erro inesperado. Tente novamente.'
const ALTURA_RODAPE = 80
const TECLA_PROXIMO = { returnKeyType: 'next', submitBehavior: 'submit' } as const

function validar(campos: Campos): Erros {
  const erros: Erros = {
    nome: validarObrigatorio(campos.nome),
    sobrenome: validarObrigatorio(campos.sobrenome),
    email: validarEmail(campos.email),
    telefone: validarTelefone(campos.telefone),
  }
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem)) as Erros
}

export function FormularioCliente({ valoresIniciais, fotoAtual, aoEnviar }: FormularioClienteProps) {
  const styles = useEstilos()
  const rolagemRef = useRef<ComponentRef<typeof KeyboardAwareScrollView>>(null)
  const sobrenomeRef = useRef<TextInputInstance>(null)
  const emailRef = useRef<TextInputInstance>(null)
  const telefoneRef = useRef<TextInputInstance>(null)
  const { bottom } = useSafeAreaInsets()
  const { registrar, rolarAte } = useRolagemAteErro<CampoComErro>(rolagemRef)
  const [campos, setCampos] = useState<Campos>(() => ({
    nome: valoresIniciais.nome,
    sobrenome: valoresIniciais.sobrenome,
    email: valoresIniciais.email,
    telefone: mascararTelefone(valoresIniciais.telefone),
  }))
  const [foto, setFoto] = useState<FotoEscolhida>()
  const [erros, setErros] = useState<Erros>({})
  const [erroServidor, setErroServidor] = useState<string>()
  const [enviando, setEnviando] = useState(false)

  const aoAlterar = (campo: keyof Campos) => (texto: string) => {
    const valor = campo === 'telefone' ? mascararTelefone(texto) : texto
    setCampos((atuais) => ({ ...atuais, [campo]: valor }))
    if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  const aoEscolherFoto = (escolhida: FotoEscolhida) => {
    setFoto(escolhida)
    setErros((atuais) => ({ ...atuais, foto: undefined }))
  }

  const aoRemoverFoto = () => {
    setFoto(undefined)
    setErros((atuais) => ({ ...atuais, foto: undefined }))
  }

  const aoFalharFoto = (mensagem: string) => {
    setFoto(undefined)
    setErros((atuais) => ({ ...atuais, foto: mensagem }))
  }

  async function enviar() {
    if (enviando) return
    setErroServidor(undefined)

    const novosErros = validar(campos)
    setErros({ ...novosErros, foto: erros.foto })
    if (Object.keys(novosErros).length > 0) {
      rolarAte(novosErros, ORDEM_DOS_CAMPOS)
      return
    }

    setEnviando(true)
    try {
      await aoEnviar({ ...campos, foto })
    } catch (erro) {
      if (erro instanceof ClienteError && erro.campo) {
        if (erro.campo === 'foto') setFoto(undefined)
        const erroDoCampo = { [erro.campo]: erro.message }
        setErros((atuais) => ({ ...atuais, ...erroDoCampo }))
        rolarAte(erroDoCampo, ORDEM_DOS_CAMPOS)
      } else {
        setErroServidor(erro instanceof ClienteError ? erro.message : MENSAGEM_INESPERADA)
        rolagemRef.current?.scrollTo({ y: 0 })
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <View style={styles.pagina}>
      <KeyboardAwareScrollView
        ref={rolagemRef}
        contentContainerStyle={[styles.conteudo, { paddingBottom: ALTURA_RODAPE + bottom + espacos.md }]}
        bottomOffset={ALTURA_RODAPE + espacos.md}
        keyboardShouldPersistTaps="handled"
      >
        {erroServidor && <Alerta variante="erro">{erroServidor}</Alerta>}

        <View onLayout={registrar('foto')}>
          <CampoFoto
            rotulo={foto || fotoAtual ? 'Trocar foto' : 'Escolher foto'}
            foto={foto}
            fotoAtual={fotoAtual}
            iniciais={iniciaisDe(valoresIniciais.nome, valoresIniciais.sobrenome)}
            legenda="Foto de perfil"
            desabilitado={enviando}
            erro={erros.foto}
            aoEscolher={aoEscolherFoto}
            aoRemover={aoRemoverFoto}
            aoFalhar={aoFalharFoto}
          />
        </View>

        <View style={styles.linha} onLayout={registrar('nome', 'sobrenome')}>
          <View style={styles.coluna}>
            <CampoTexto
              rotulo="Nome"
              autoCapitalize="words"
              autoComplete="off"
              editable={!enviando}
              {...TECLA_PROXIMO}
              onSubmitEditing={() => sobrenomeRef.current?.focus()}
              value={campos.nome}
              onChangeText={aoAlterar('nome')}
              erro={erros.nome}
            />
          </View>
          <View style={styles.coluna}>
            <CampoTexto
              ref={sobrenomeRef}
              rotulo="Sobrenome"
              autoCapitalize="words"
              autoComplete="off"
              editable={!enviando}
              {...TECLA_PROXIMO}
              onSubmitEditing={() => emailRef.current?.focus()}
              value={campos.sobrenome}
              onChangeText={aoAlterar('sobrenome')}
              erro={erros.sobrenome}
            />
          </View>
        </View>

        <View onLayout={registrar('email')}>
          <CampoTexto
            ref={emailRef}
            rotulo="E-mail"
            placeholder="email@exemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            editable={!enviando}
            {...TECLA_PROXIMO}
            onSubmitEditing={() => telefoneRef.current?.focus()}
            value={campos.email}
            onChangeText={aoAlterar('email')}
            erro={erros.email}
          />
        </View>

        <CampoTexto rotulo="CPF" editable={false} value={mascararCpf(valoresIniciais.cpf)} />

        <View onLayout={registrar('telefone')}>
          <CampoTexto
            ref={telefoneRef}
            rotulo="Telefone"
            placeholder="(00) 00000-0000"
            keyboardType="number-pad"
            editable={!enviando}
            returnKeyType="done"
            onSubmitEditing={() => void enviar()}
            value={campos.telefone}
            onChangeText={aoAlterar('telefone')}
            erro={erros.telefone}
          />
        </View>
      </KeyboardAwareScrollView>

      <KeyboardStickyView
        testID="rodape-formulario"
        offset={{ opened: bottom }}
        style={[styles.rodape, { paddingBottom: espacos.md + bottom }]}
      >
        <Botao larguraTotal carregando={enviando} textoCarregando="Salvando…" onPress={enviar}>
          Salvar alterações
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
    gap: 20,
    padding: espacos.md,
  },
  linha: {
    flexDirection: 'row',
    gap: 12,
  },
  coluna: {
    flex: 1,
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
