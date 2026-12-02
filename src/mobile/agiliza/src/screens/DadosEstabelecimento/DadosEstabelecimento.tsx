import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { ActivityIndicator, Text, View, type TextInputInstance } from 'react-native'
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CampoFoto } from '@/components/CampoFoto/CampoFoto'
import { CampoHora } from '@/components/CampoHora/CampoHora'
import { CampoInterruptor } from '@/components/CampoInterruptor/CampoInterruptor'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { ListaSelecao } from '@/components/ListaSelecao/ListaSelecao'
import { useRolagemAteErro } from '@/hooks/useRolagemAteErro'
import {
  EstabelecimentoError,
  atualizarEstabelecimento,
  buscarDadosDoEstabelecimento,
  cadastrarEstabelecimento,
  enviarFotoEstabelecimento,
  urlFotoEstabelecimento,
  type DadosDoEstabelecimento,
} from '@/services/estabelecimentoService'
import type { FotoEscolhida } from '@/services/fotoAparelho'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { mascararCnpj, mascararCoordenada, mascararTelefone, somenteAlfanumericos, somenteDigitos } from '@/utils/mascaras'
import { validarCnpj, validarEmail, validarObrigatorio, validarTelefone } from '@/utils/validacao'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

const ERRO_CARGA = 'Não foi possível carregar os dados do estabelecimento. Tente novamente em instantes.'
const MENSAGEM_INESPERADA = 'Ocorreu um erro inesperado. Tente novamente.'
const SEM_ESTABELECIMENTO = 'Você ainda não possui um estabelecimento cadastrado.'
const DICA_FIDELIDADE =
  'Seus clientes acumulam pontos a cada atendimento concluído e podem trocá-los por prêmios do estabelecimento.'
const ALTURA_RODAPE = 80
const TECLA_PROXIMO = { returnKeyType: 'next', submitBehavior: 'submit' } as const

const DIAS_SEMANA = [
  { valor: 'domingo', rotulo: 'Domingo' },
  { valor: 'segunda', rotulo: 'Segunda' },
  { valor: 'terca', rotulo: 'Terça' },
  { valor: 'quarta', rotulo: 'Quarta' },
  { valor: 'quinta', rotulo: 'Quinta' },
  { valor: 'sexta', rotulo: 'Sexta' },
  { valor: 'sabado', rotulo: 'Sábado' },
] as const

type Campos = {
  nome: string
  razaoSocial: string
  cnpj: string
  email: string
  endereco: string
  latitude: string
  longitude: string
  telefone: string
  horarioAbertura: string
  horarioFechamento: string
  diasFuncionamento: string[]
  fidelidade: boolean
  descricao: string
}

type CampoComErro = keyof Campos | 'foto'
type Erros = Partial<Record<CampoComErro, string>>

const ORDEM_DOS_CAMPOS: CampoComErro[] = [
  'foto',
  'nome',
  'razaoSocial',
  'cnpj',
  'email',
  'endereco',
  'latitude',
  'longitude',
  'telefone',
  'horarioAbertura',
  'horarioFechamento',
  'diasFuncionamento',
  'descricao',
]

function camposIniciais(valores: DadosDoEstabelecimento): Campos {
  return {
    nome: valores.nome ?? '',
    razaoSocial: valores.razaoSocial ?? '',
    cnpj: mascararCnpj(valores.cnpj ?? ''),
    email: valores.email ?? '',
    endereco: valores.endereco ?? '',
    latitude: valores.latitude != null ? String(valores.latitude) : '',
    longitude: valores.longitude != null ? String(valores.longitude) : '',
    telefone: mascararTelefone(valores.telefone ?? ''),
    horarioAbertura: (valores.horarioAbertura ?? '').slice(0, 5),
    horarioFechamento: (valores.horarioFechamento ?? '').slice(0, 5),
    diasFuncionamento: valores.diasFuncionamento ?? [],
    fidelidade: valores.fidelidade ?? false,
    descricao: valores.descricao ?? '',
  }
}

function validarCoordenada(valor: string, rotulo: string, minimo: number, maximo: number): string | undefined {
  if (!valor.trim()) return 'Campo obrigatório.'
  const numero = Number(valor.trim().replace(',', '.'))
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) {
    return `Informe uma ${rotulo.toLowerCase()} entre ${minimo} e ${maximo}.`
  }
  return undefined
}

function validar(campos: Campos): Erros {
  const erros: Erros = {
    nome: validarObrigatorio(campos.nome),
    razaoSocial: validarObrigatorio(campos.razaoSocial),
    cnpj: validarCnpj(campos.cnpj),
    email: validarEmail(campos.email),
    endereco: validarObrigatorio(campos.endereco),
    latitude: validarCoordenada(campos.latitude, 'Latitude', -90, 90),
    longitude: validarCoordenada(campos.longitude, 'Longitude', -180, 180),
    telefone: validarTelefone(campos.telefone),
    horarioAbertura: campos.horarioAbertura ? undefined : 'Campo obrigatório.',
    horarioFechamento: campos.horarioFechamento ? undefined : 'Campo obrigatório.',
  }

  if (
    campos.horarioAbertura &&
    campos.horarioFechamento &&
    campos.horarioFechamento <= campos.horarioAbertura
  ) {
    erros.horarioFechamento = 'O fechamento deve ser depois da abertura.'
  }

  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem)) as Erros
}

function paraEnvio(campos: Campos) {
  return {
    nome: campos.nome.trim(),
    razaoSocial: campos.razaoSocial.trim(),
    cnpj: somenteAlfanumericos(campos.cnpj),
    email: campos.email.trim(),
    endereco: campos.endereco.trim(),
    latitude: Number(campos.latitude),
    longitude: Number(campos.longitude),
    telefone: somenteDigitos(campos.telefone),
    horarioAbertura: campos.horarioAbertura,
    horarioFechamento: campos.horarioFechamento,
    diasFuncionamento: campos.diasFuncionamento,
    fidelidade: campos.fidelidade,
    descricao: campos.descricao.trim(),
  }
}

function avisoDoSalvamento(fotoSalva: boolean): string {
  const sucesso = 'Dados do estabelecimento atualizados com sucesso'
  return fotoSalva ? `${sucesso}.` : `${sucesso}, mas a foto não foi salva.`
}

function avisoDoCadastro(fotoSalva: boolean): string {
  const sucesso = 'Estabelecimento cadastrado com sucesso'
  return fotoSalva ? `${sucesso}.` : `${sucesso}, mas a foto não foi salva.`
}

const CAMPOS_VAZIOS: Campos = {
  nome: '',
  razaoSocial: '',
  cnpj: '',
  email: '',
  endereco: '',
  latitude: '',
  longitude: '',
  telefone: '',
  horarioAbertura: '',
  horarioFechamento: '',
  diasFuncionamento: [],
  fidelidade: false,
  descricao: '',
}

export function DadosEstabelecimento() {
  const styles = useEstilos()
  const cores = useCores()
  const { modo } = useLocalSearchParams<{ modo?: string }>()
  const cadastro = modo === 'cadastro'
  const rolagemRef = useRef<ComponentRef<typeof KeyboardAwareScrollView>>(null)
  const razaoSocialRef = useRef<TextInputInstance>(null)
  const cnpjRef = useRef<TextInputInstance>(null)
  const emailRef = useRef<TextInputInstance>(null)
  const enderecoRef = useRef<TextInputInstance>(null)
  const latitudeRef = useRef<TextInputInstance>(null)
  const longitudeRef = useRef<TextInputInstance>(null)
  const telefoneRef = useRef<TextInputInstance>(null)
  const descricaoRef = useRef<TextInputInstance>(null)
  const { bottom } = useSafeAreaInsets()
  const { registrar, rolarAte } = useRolagemAteErro<CampoComErro>(rolagemRef)
  const [carregando, setCarregando] = useState(!cadastro)
  const [erroCarga, setErroCarga] = useState(false)
  const [tentativas, setTentativas] = useState(0)
  const [semEstabelecimento, setSemEstabelecimento] = useState(false)
  const [dados, setDados] = useState<DadosDoEstabelecimento | null>(null)
  const [campos, setCampos] = useState<Campos | null>(cadastro ? CAMPOS_VAZIOS : null)
  const [foto, setFoto] = useState<FotoEscolhida>()
  const [erros, setErros] = useState<Erros>({})
  const [erroServidor, setErroServidor] = useState<string>()
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    if (cadastro) return
    let ativo = true

    buscarDadosDoEstabelecimento()
      .then((estabelecimento) => {
        if (!ativo) return
        if (!estabelecimento) {
          setSemEstabelecimento(true)
          return
        }
        setDados(estabelecimento)
        setCampos(camposIniciais(estabelecimento))
        setErros({})
        setErroServidor(undefined)
      })
      .catch(() => {
        if (ativo) setErroCarga(true)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [tentativas, cadastro])

  function tentarNovamente() {
    setErroCarga(false)
    setCarregando(true)
    setTentativas((valor) => valor + 1)
  }

  const aoAlterar = (campo: keyof Campos) => (texto: string) => {
    let valor = texto
    if (campo === 'cnpj') valor = mascararCnpj(valor)
    if (campo === 'telefone') valor = mascararTelefone(valor)
    if (campo === 'latitude' || campo === 'longitude') valor = mascararCoordenada(valor)

    setCampos((atuais) => (atuais ? { ...atuais, [campo]: valor } : atuais))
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

  async function salvar() {
    if (enviando || !campos || (!cadastro && !dados)) return
    setErroServidor(undefined)

    const novosErros = validar(campos)
    setErros({ ...novosErros, foto: erros.foto })
    if (Object.keys(novosErros).length > 0) {
      rolarAte(novosErros, ORDEM_DOS_CAMPOS)
      return
    }

    setEnviando(true)
    try {
      let id = dados?.id
      if (cadastro) {
        id = (await cadastrarEstabelecimento(paraEnvio(campos))).id
      } else if (dados) {
        await atualizarEstabelecimento(dados.id, paraEnvio(campos))
      }

      const fotoSalva = foto && id
        ? await enviarFotoEstabelecimento(id, foto).then(
            () => true,
            () => false,
          )
        : true

      const aviso = cadastro ? avisoDoCadastro(fotoSalva) : avisoDoSalvamento(fotoSalva)
      router.dismissTo({ pathname: '/gestor/painel', params: { aviso } })
    } catch (erro) {
      if (erro instanceof EstabelecimentoError && erro.campo) {
        const erroDoCampo = { [erro.campo]: erro.message }
        setErros((atuais) => ({ ...atuais, ...erroDoCampo }))
        rolarAte(erroDoCampo, ORDEM_DOS_CAMPOS)
      } else {
        setErroServidor(erro instanceof EstabelecimentoError ? erro.message : MENSAGEM_INESPERADA)
        rolagemRef.current?.scrollTo({ y: 0 })
      }
    } finally {
      setEnviando(false)
    }
  }

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator
          size="large"
          color={cores.texto}
          accessibilityLabel="Carregando dados do estabelecimento"
        />
      </View>
    )
  }

  if (semEstabelecimento) {
    return (
      <View style={styles.centro}>
        <Text style={styles.semEstabelecimento}>{SEM_ESTABELECIMENTO}</Text>
      </View>
    )
  }

  if (erroCarga || !campos) {
    return (
      <View style={styles.centro}>
        <Alerta variante="erro">{ERRO_CARGA}</Alerta>
        <Botao variante="secundario" larguraTotal onPress={tentarNovamente}>
          Tentar novamente
        </Botao>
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
        {erroServidor && <Alerta variante="erro">{erroServidor}</Alerta>}

        <View onLayout={registrar('foto')}>
          <CampoFoto
            rotulo={foto || dados?.fotoAtualizadaEm ? 'Trocar foto principal' : 'Escolher foto principal'}
            legenda="Foto principal (opcional)"
            foto={foto}
            fotoAtual={dados ? urlFotoEstabelecimento(dados.id, dados.fotoAtualizadaEm) : null}
            erro={erros.foto}
            aoEscolher={aoEscolherFoto}
            aoRemover={aoRemoverFoto}
            aoFalhar={aoFalharFoto}
          />
        </View>

        <View onLayout={registrar('nome')}>
          <CampoTexto
            rotulo="Nome fantasia"
            autoCapitalize="words"
            autoComplete="off"
            {...TECLA_PROXIMO}
            onSubmitEditing={() => razaoSocialRef.current?.focus()}
            value={campos.nome}
            onChangeText={aoAlterar('nome')}
            erro={erros.nome}
          />
        </View>

        <View onLayout={registrar('razaoSocial')}>
          <CampoTexto
            ref={razaoSocialRef}
            rotulo="Razão social"
            autoCapitalize="words"
            autoComplete="off"
            {...TECLA_PROXIMO}
            onSubmitEditing={() => cnpjRef.current?.focus()}
            value={campos.razaoSocial}
            onChangeText={aoAlterar('razaoSocial')}
            erro={erros.razaoSocial}
          />
        </View>

        <View onLayout={registrar('cnpj')}>
          <CampoTexto
            ref={cnpjRef}
            rotulo="CNPJ"
            placeholder="00.000.000/0000-00"
            autoCapitalize="characters"
            autoCorrect={false}
            autoComplete="off"
            {...TECLA_PROXIMO}
            onSubmitEditing={() => emailRef.current?.focus()}
            value={campos.cnpj}
            onChangeText={aoAlterar('cnpj')}
            erro={erros.cnpj}
          />
        </View>

        <View onLayout={registrar('email')}>
          <CampoTexto
            ref={emailRef}
            rotulo="E-mail"
            placeholder="contato@exemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            {...TECLA_PROXIMO}
            onSubmitEditing={() => enderecoRef.current?.focus()}
            value={campos.email}
            onChangeText={aoAlterar('email')}
            erro={erros.email}
          />
        </View>

        <View onLayout={registrar('endereco')}>
          <CampoTexto
            ref={enderecoRef}
            rotulo="Endereço"
            autoCapitalize="words"
            autoComplete="off"
            {...TECLA_PROXIMO}
            onSubmitEditing={() => latitudeRef.current?.focus()}
            value={campos.endereco}
            onChangeText={aoAlterar('endereco')}
            erro={erros.endereco}
          />
        </View>

        <View style={styles.linha} onLayout={registrar('latitude', 'longitude')}>
          <View style={styles.coluna}>
            <CampoTexto
              ref={latitudeRef}
              rotulo="Latitude"
              placeholder="-19.920382"
              keyboardType="numbers-and-punctuation"
              {...TECLA_PROXIMO}
              onSubmitEditing={() => longitudeRef.current?.focus()}
              value={campos.latitude}
              onChangeText={aoAlterar('latitude')}
              erro={erros.latitude}
            />
          </View>
          <View style={styles.coluna}>
            <CampoTexto
              ref={longitudeRef}
              rotulo="Longitude"
              placeholder="-43.938004"
              keyboardType="numbers-and-punctuation"
              {...TECLA_PROXIMO}
              onSubmitEditing={() => telefoneRef.current?.focus()}
              value={campos.longitude}
              onChangeText={aoAlterar('longitude')}
              erro={erros.longitude}
            />
          </View>
        </View>

        <View onLayout={registrar('telefone')}>
          <CampoTexto
            ref={telefoneRef}
            rotulo="Telefone"
            placeholder="(00) 00000-0000"
            keyboardType="phone-pad"
            autoComplete="tel"
            returnKeyType="done"
            value={campos.telefone}
            onChangeText={aoAlterar('telefone')}
            erro={erros.telefone}
          />
        </View>

        <View style={styles.linha} onLayout={registrar('horarioAbertura', 'horarioFechamento')}>
          <View style={styles.coluna}>
            <CampoHora
              rotulo="Horário de abertura"
              valor={campos.horarioAbertura}
              aoAlterar={aoAlterar('horarioAbertura')}
            />
            {erros.horarioAbertura && <Text style={styles.erro}>{erros.horarioAbertura}</Text>}
          </View>
          <View style={styles.coluna}>
            <CampoHora
              rotulo="Horário de fechamento"
              valor={campos.horarioFechamento}
              aoAlterar={aoAlterar('horarioFechamento')}
            />
            {erros.horarioFechamento && <Text style={styles.erro}>{erros.horarioFechamento}</Text>}
          </View>
        </View>

        <View onLayout={registrar('diasFuncionamento')}>
          <ListaSelecao
            rotulo="Dias de funcionamento"
            opcoes={DIAS_SEMANA.map(({ valor, rotulo }) => ({ valor, rotulo }))}
            valores={campos.diasFuncionamento}
            aoAlterar={(selecionados) => {
              setCampos((atuais) => (atuais ? { ...atuais, diasFuncionamento: selecionados } : atuais))
              if (erros.diasFuncionamento) setErros((atuais) => ({ ...atuais, diasFuncionamento: undefined }))
            }}
            erro={erros.diasFuncionamento}
          />
        </View>

        <View onLayout={registrar('fidelidade')}>
          <CampoInterruptor
            rotulo="Programa de fidelidade"
            valor={campos.fidelidade}
            aoAlterar={(valor) => setCampos((atuais) => (atuais ? { ...atuais, fidelidade: valor } : atuais))}
          />
          <Text style={styles.dica}>{DICA_FIDELIDADE}</Text>
        </View>

        <View onLayout={registrar('descricao')}>
          <CampoTexto
            ref={descricaoRef}
            rotulo="Descrição (opcional)"
            placeholder="Descreva o seu estabelecimento"
            multiline
            returnKeyType="done"
            value={campos.descricao}
            onChangeText={aoAlterar('descricao')}
            erro={erros.descricao}
          />
        </View>
      </KeyboardAwareScrollView>

      <KeyboardStickyView
        testID="rodape-formulario"
        offset={{ opened: bottom }}
        style={[styles.rodape, { paddingBottom: espacos.md + bottom }]}
      >
        <Botao variante="contorno" larguraTotal desabilitado={enviando} onPress={() => router.back()}>
          Cancelar
        </Botao>
        <Botao
          larguraTotal
          carregando={enviando}
          textoCarregando={cadastro ? 'Cadastrando…' : 'Salvando…'}
          onPress={() => void salvar()}
        >
          {cadastro ? 'Cadastrar estabelecimento' : 'Salvar alterações'}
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
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.fundo,
  },
  semEstabelecimento: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
    textAlign: 'center',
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
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    lineHeight: 18,
    color: cores.textoSuave,
    marginTop: espacos.xs,
  },
  erro: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.perigo,
    marginTop: 6,
  },
  rodape: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: espacos.sm,
    paddingTop: espacos.md,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
}))
