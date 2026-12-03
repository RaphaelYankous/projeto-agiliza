import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { ActivityIndicator, Text, View, type TextInputInstance } from 'react-native'
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CampoFoto } from '@/components/CampoFoto/CampoFoto'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { Icone } from '@/components/Icone/Icone'
import { ListaSelecao } from '@/components/ListaSelecao/ListaSelecao'
import { useRolagemAteErro } from '@/hooks/useRolagemAteErro'
import { listarServicos, type Servico } from '@/services/estabelecimentoService'
import type { FotoEscolhida } from '@/services/fotoAparelho'
import { ProfissionalError, type DadosNovoProfissional } from '@/services/profissionaisService'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { formatarPreco } from '@/utils/formatacao'
import { mascararCpf, mascararTelefone } from '@/utils/mascaras'
import {
  validarCpf,
  validarEmail,
  validarObrigatorio,
  validarSenha,
  SENHA_TAMANHO_MINIMO,
  validarTelefone,
} from '@/utils/validacao'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

export type ValoresProfissional = DadosNovoProfissional & { foto?: FotoEscolhida }

type Campos = Omit<DadosNovoProfissional, 'servicoIds'>
type CampoComErro = keyof Campos | 'servicoIds' | 'foto'
type Erros = Partial<Record<CampoComErro, string>>

type FormularioProfissionalProps = {
  modo: 'cadastro' | 'edicao'
  estabelecimentoId: string
  valoresIniciais?: DadosNovoProfissional
  fotoAtual?: string | null
  textoEnviar: string
  textoEnviando: string
  aoEnviar: (valores: ValoresProfissional) => Promise<void>
}

const VALORES_VAZIOS: DadosNovoProfissional = {
  nome: '',
  sobrenome: '',
  email: '',
  cpf: '',
  telefone: '',
  senha: '',
  servicoIds: [],
}

const ORDEM_DOS_CAMPOS: CampoComErro[] = ['foto', 'nome', 'sobrenome', 'email', 'cpf', 'telefone', 'senha', 'servicoIds']

const ERRO_CARGA = 'Não foi possível carregar os serviços agora. Tente novamente em instantes.'
const MENSAGEM_INESPERADA = 'Ocorreu um erro inesperado. Tente novamente.'
const DICA_HORARIOS =
  'Sem horário, o profissional não aparece para os clientes. Cadastre os horários depois, pela lista de profissionais.'
const ALTURA_RODAPE = 80
const TECLA_PROXIMO = { returnKeyType: 'next', submitBehavior: 'submit' } as const

function camposIniciais(valores: DadosNovoProfissional): Campos {
  return {
    nome: valores.nome,
    sobrenome: valores.sobrenome,
    email: valores.email,
    cpf: mascararCpf(valores.cpf),
    telefone: mascararTelefone(valores.telefone),
    senha: valores.senha,
  }
}

function validar(modo: FormularioProfissionalProps['modo'], campos: Campos, servicoIds: string[]): Erros {
  const cadastro = modo === 'cadastro'
  const erros: Erros = {
    nome: validarObrigatorio(campos.nome),
    sobrenome: validarObrigatorio(campos.sobrenome),
    email: validarEmail(campos.email),
    cpf: cadastro ? validarCpf(campos.cpf) : undefined,
    telefone: validarTelefone(campos.telefone),
    senha: cadastro ? validarSenha(campos.senha) : undefined,
    servicoIds: servicoIds.length === 0 ? 'Selecione ao menos um serviço.' : undefined,
  }
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem)) as Erros
}

export function FormularioProfissional({
  modo,
  estabelecimentoId,
  valoresIniciais = VALORES_VAZIOS,
  fotoAtual,
  textoEnviar,
  textoEnviando,
  aoEnviar,
}: FormularioProfissionalProps) {
  const styles = useEstilos()
  const cores = useCores()
  const rolagemRef = useRef<ComponentRef<typeof KeyboardAwareScrollView>>(null)
  const sobrenomeRef = useRef<TextInputInstance>(null)
  const emailRef = useRef<TextInputInstance>(null)
  const cpfRef = useRef<TextInputInstance>(null)
  const telefoneRef = useRef<TextInputInstance>(null)
  const senhaRef = useRef<TextInputInstance>(null)
  const { bottom } = useSafeAreaInsets()
  const { registrar, rolarAte } = useRolagemAteErro<CampoComErro>(rolagemRef)
  const [servicos, setServicos] = useState<Servico[] | null>(null)
  const [erroCarga, setErroCarga] = useState(false)
  const [campos, setCampos] = useState<Campos>(() => camposIniciais(valoresIniciais))
  const [servicoIds, setServicoIds] = useState<string[]>(valoresIniciais.servicoIds)
  const [foto, setFoto] = useState<FotoEscolhida>()
  const [erros, setErros] = useState<Erros>({})
  const [erroServidor, setErroServidor] = useState<string>()
  const [enviando, setEnviando] = useState(false)
  const edicao = modo === 'edicao'

  useEffect(() => {
    listarServicos(estabelecimentoId)
      .then(setServicos)
      .catch(() => setErroCarga(true))
  }, [estabelecimentoId])

  const aoAlterar = (campo: keyof Campos) => (texto: string) => {
    let valor = texto
    if (campo === 'cpf') valor = mascararCpf(valor)
    if (campo === 'telefone') valor = mascararTelefone(valor)

    setCampos((atuais) => ({ ...atuais, [campo]: valor }))
    if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  const aoSelecionarServicos = (selecionados: string[]) => {
    setServicoIds(selecionados)
    if (erros.servicoIds) setErros((atuais) => ({ ...atuais, servicoIds: undefined }))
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

    const novosErros = validar(modo, campos, servicoIds)
    setErros({ ...novosErros, foto: erros.foto })
    if (Object.keys(novosErros).length > 0) {
      rolarAte(novosErros, ORDEM_DOS_CAMPOS)
      return
    }

    setEnviando(true)
    try {
      await aoEnviar({ ...campos, servicoIds, foto })
    } catch (erro) {
      if (erro instanceof ProfissionalError && erro.campo) {
        const erroDoCampo = { [erro.campo]: erro.message }
        setErros((atuais) => ({ ...atuais, ...erroDoCampo }))
        rolarAte(erroDoCampo, ORDEM_DOS_CAMPOS)
      } else {
        setErroServidor(erro instanceof ProfissionalError ? erro.message : MENSAGEM_INESPERADA)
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
        {erroServidor && <Alerta variante="erro">{erroServidor}</Alerta>}

        <View onLayout={registrar('foto')}>
          <CampoFoto
            rotulo={foto || fotoAtual ? 'Trocar foto' : 'Escolher foto'}
            foto={foto}
            fotoAtual={fotoAtual}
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
            {...TECLA_PROXIMO}
            onSubmitEditing={() => (edicao ? telefoneRef : cpfRef).current?.focus()}
            value={campos.email}
            onChangeText={aoAlterar('email')}
            erro={erros.email}
          />
        </View>

        <View onLayout={registrar('cpf')}>
          <CampoTexto
            ref={cpfRef}
            rotulo="CPF"
            placeholder="000.000.000-00"
            keyboardType="number-pad"
            editable={!edicao}
            {...TECLA_PROXIMO}
            onSubmitEditing={() => telefoneRef.current?.focus()}
            value={campos.cpf}
            onChangeText={aoAlterar('cpf')}
            erro={erros.cpf}
          />
        </View>

        <View onLayout={registrar('telefone')}>
          <CampoTexto
            ref={telefoneRef}
            rotulo="Telefone"
            placeholder="(00) 00000-0000"
            keyboardType="number-pad"
            {...(edicao ? { returnKeyType: 'done' } : TECLA_PROXIMO)}
            onSubmitEditing={edicao ? undefined : () => senhaRef.current?.focus()}
            value={campos.telefone}
            onChangeText={aoAlterar('telefone')}
            erro={erros.telefone}
          />
        </View>

        {!edicao && (
          <View onLayout={registrar('senha')}>
            <CampoTexto
              ref={senhaRef}
              rotulo="Senha de acesso"
              senha
              placeholder={`Mínimo de ${SENHA_TAMANHO_MINIMO} caracteres`}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="done"
              value={campos.senha}
              onChangeText={aoAlterar('senha')}
              erro={erros.senha}
            />
          </View>
        )}

        {servicos && (
          <View onLayout={registrar('servicoIds')}>
            <ListaSelecao
              rotulo="Serviços"
              opcoes={servicos.map((servico) => ({
                valor: servico.id,
                rotulo: servico.nome,
                detalhe: formatarPreco(servico.preco),
              }))}
              valores={servicoIds}
              aoAlterar={aoSelecionarServicos}
              erro={erros.servicoIds}
            />
          </View>
        )}

        {!edicao && (
          <View style={styles.dica}>
            <Icone nome="relogio" tamanho={16} cor={cores.textoSuave} />
            <Text style={styles.textoDica}>{DICA_HORARIOS}</Text>
          </View>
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
          textoCarregando={textoEnviando}
          desabilitado={!servicos?.length}
          onPress={enviar}
        >
          {textoEnviar}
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
  linha: {
    flexDirection: 'row',
    gap: 12,
  },
  coluna: {
    flex: 1,
  },
  dica: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espacos.sm,
  },
  textoDica: {
    flex: 1,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    lineHeight: 18,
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
