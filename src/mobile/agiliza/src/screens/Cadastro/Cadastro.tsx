import { router } from 'expo-router'
import { useRef, useState } from 'react'
import { StyleSheet, View, type ScrollViewInstance, type TextInputInstance } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CampoFoto } from '@/components/CampoFoto/CampoFoto'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { LayoutAutenticacao } from '@/components/LayoutAutenticacao/LayoutAutenticacao'
import { RodapeLink } from '@/components/RodapeLink/RodapeLink'
import { SeletorSegmentado } from '@/components/SeletorSegmentado/SeletorSegmentado'
import { CadastroError, cadastrarUsuario, type PerfilCadastro } from '@/services/cadastroService'
import type { FotoEscolhida } from '@/services/fotoAparelho'
import { mascararCpf, mascararTelefone } from '@/utils/mascaras'
import {
  validarConfirmacaoSenha,
  validarCpf,
  validarEmail,
  validarObrigatorio,
  validarSenha,
  SENHA_TAMANHO_MINIMO,
  validarTelefone,
} from '@/utils/validacao'

type Campos = {
  nome: string
  sobrenome: string
  email: string
  cpf: string
  telefone: string
  senha: string
  confirmacaoSenha: string
}
type Erros = Partial<Record<keyof Campos | 'foto', string>>

const CAMPOS_VAZIOS: Campos = {
  nome: '',
  sobrenome: '',
  email: '',
  cpf: '',
  telefone: '',
  senha: '',
  confirmacaoSenha: '',
}

const OPCOES_PERFIL: { valor: PerfilCadastro; rotulo: string }[] = [
  { valor: 'cliente', rotulo: 'Cliente' },
  { valor: 'gestor', rotulo: 'Gestor de estabelecimento' },
]

const MENSAGEM_INESPERADA = 'Ocorreu um erro inesperado. Tente novamente.'

const TECLA_PROXIMO = { returnKeyType: 'next', submitBehavior: 'submit' } as const

function validar(campos: Campos): Erros {
  const erros: Erros = {
    nome: validarObrigatorio(campos.nome),
    sobrenome: validarObrigatorio(campos.sobrenome),
    email: validarEmail(campos.email),
    cpf: validarCpf(campos.cpf),
    telefone: validarTelefone(campos.telefone),
    senha: validarSenha(campos.senha),
    confirmacaoSenha: validarConfirmacaoSenha(campos.senha, campos.confirmacaoSenha),
  }
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem)) as Erros
}

export function Cadastro() {
  const rolagemRef = useRef<ScrollViewInstance>(null)
  const sobrenomeRef = useRef<TextInputInstance>(null)
  const emailRef = useRef<TextInputInstance>(null)
  const cpfRef = useRef<TextInputInstance>(null)
  const telefoneRef = useRef<TextInputInstance>(null)
  const senhaRef = useRef<TextInputInstance>(null)
  const confirmacaoSenhaRef = useRef<TextInputInstance>(null)
  const [perfil, setPerfil] = useState<PerfilCadastro>('cliente')
  const [campos, setCampos] = useState<Campos>(CAMPOS_VAZIOS)
  const [foto, setFoto] = useState<FotoEscolhida>()
  const [erros, setErros] = useState<Erros>({})
  const [erroServidor, setErroServidor] = useState<string>()
  const [enviando, setEnviando] = useState(false)

  const aoAlterar = (campo: keyof Campos) => (texto: string) => {
    let valor = texto
    if (campo === 'cpf') valor = mascararCpf(valor)
    if (campo === 'telefone') valor = mascararTelefone(valor)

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

  const aoEnviar = async () => {
    if (enviando) return
    setErroServidor(undefined)

    const novosErros = validar(campos)
    setErros({ ...novosErros, foto: erros.foto })
    if (Object.keys(novosErros).length > 0) return

    setEnviando(true)
    try {
      await cadastrarUsuario(perfil, { ...campos, foto })
      router.dismissTo({ pathname: '/', params: { contaCriada: '1' } })
    } catch (erro) {
      if (erro instanceof CadastroError && erro.campo === 'foto') {
        aoFalharFoto(erro.message)
      } else {
        setErroServidor(erro instanceof CadastroError ? erro.message : MENSAGEM_INESPERADA)
      }
      rolagemRef.current?.scrollTo({ y: 0 })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <LayoutAutenticacao titulo="Criar conta" ref={rolagemRef}>
      <View style={styles.formulario}>
        <SeletorSegmentado
          rotulo="Tipo de conta"
          opcoes={OPCOES_PERFIL}
          valor={perfil}
          aoAlterar={setPerfil}
        />

        {erroServidor && <Alerta variante="erro">{erroServidor}</Alerta>}

        <CampoFoto
          rotulo={foto ? 'Trocar foto' : 'Escolher foto'}
          foto={foto}
          erro={erros.foto}
          aoEscolher={aoEscolherFoto}
          aoRemover={aoRemoverFoto}
          aoFalhar={aoFalharFoto}
        />

        <CampoTexto
          rotulo="Nome"
          autoCapitalize="words"
          autoComplete="given-name"
          textContentType="givenName"
          {...TECLA_PROXIMO}
          onSubmitEditing={() => sobrenomeRef.current?.focus()}
          value={campos.nome}
          onChangeText={aoAlterar('nome')}
          erro={erros.nome}
        />
        <CampoTexto
          ref={sobrenomeRef}
          rotulo="Sobrenome"
          autoCapitalize="words"
          autoComplete="family-name"
          textContentType="familyName"
          {...TECLA_PROXIMO}
          onSubmitEditing={() => emailRef.current?.focus()}
          value={campos.sobrenome}
          onChangeText={aoAlterar('sobrenome')}
          erro={erros.sobrenome}
        />
        <CampoTexto
          ref={emailRef}
          rotulo="E-mail"
          placeholder="seuemail@exemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          {...TECLA_PROXIMO}
          onSubmitEditing={() => cpfRef.current?.focus()}
          value={campos.email}
          onChangeText={aoAlterar('email')}
          erro={erros.email}
        />
        <CampoTexto
          ref={cpfRef}
          rotulo="CPF"
          placeholder="000.000.000-00"
          keyboardType="number-pad"
          {...TECLA_PROXIMO}
          onSubmitEditing={() => telefoneRef.current?.focus()}
          value={campos.cpf}
          onChangeText={aoAlterar('cpf')}
          erro={erros.cpf}
        />
        <CampoTexto
          ref={telefoneRef}
          rotulo="Telefone"
          placeholder="(00) 00000-0000"
          keyboardType="number-pad"
          autoComplete="tel-national"
          textContentType="telephoneNumber"
          {...TECLA_PROXIMO}
          onSubmitEditing={() => senhaRef.current?.focus()}
          value={campos.telefone}
          onChangeText={aoAlterar('telefone')}
          erro={erros.telefone}
        />
        <CampoTexto
          ref={senhaRef}
          rotulo="Senha"
          senha
          placeholder={`Mínimo de ${SENHA_TAMANHO_MINIMO} caracteres`}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          {...TECLA_PROXIMO}
          onSubmitEditing={() => confirmacaoSenhaRef.current?.focus()}
          value={campos.senha}
          onChangeText={aoAlterar('senha')}
          erro={erros.senha}
        />
        <CampoTexto
          ref={confirmacaoSenhaRef}
          rotulo="Confirmar senha"
          senha
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={aoEnviar}
          value={campos.confirmacaoSenha}
          onChangeText={aoAlterar('confirmacaoSenha')}
          erro={erros.confirmacaoSenha}
        />

        <Botao larguraTotal carregando={enviando} textoCarregando="Criando conta…" onPress={aoEnviar}>
          Criar conta
        </Botao>

        <RodapeLink texto="Já tem uma conta?" rotuloLink="Realizar login" href="/" dismissTo />
      </View>
    </LayoutAutenticacao>
  )
}

const styles = StyleSheet.create({
  formulario: {
    gap: 20,
  },
})
