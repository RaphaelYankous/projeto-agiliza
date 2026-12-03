import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { ActionButton } from '../ActionButton'
import { Alert } from '../Alert'
import { CampoFoto } from '../CampoFoto'
import { TextField } from '../TextField'
import {
  EstabelecimentoError,
  FotoEstabelecimentoError,
  type DadosCriacaoEstabelecimento,
} from '../../services/estabelecimentoService'
import {
  mascararCnpj,
  mascararTelefone,
  somenteAlfanumericos,
  somenteDigitos,
} from '../../utils/mascaras'
import {
  validarArquivoFoto,
  validarCnpj,
  validarEmail,
  validarTelefone,
} from '../../utils/validacao'
import styles from './FormularioEstabelecimento.module.css'

export type ValoresEstabelecimento = DadosCriacaoEstabelecimento

export type ValoresIniciaisEstabelecimento = {
  nome?: string
  razaoSocial?: string
  cnpj?: string
  email?: string
  endereco?: string
  latitude?: number | string
  longitude?: number | string
  telefone?: string
  horarioAbertura?: string
  horarioFechamento?: string
  diasFuncionamento?: string[]
  fidelidade?: boolean
  descricao?: string | null
  categoria?: string | null
}

const CATEGORIAS = [
  { valor: 'cabelo', rotulo: 'Cabelo' },
  { valor: 'barba', rotulo: 'Barba' },
  { valor: 'unhas', rotulo: 'Unhas' },
  { valor: 'estetica', rotulo: 'Estética' },
  { valor: 'maquiagem', rotulo: 'Maquiagem' },
] as const

const DIAS_SEMANA = [
  { valor: 'domingo', rotulo: 'Domingo' },
  { valor: 'segunda', rotulo: 'Segunda' },
  { valor: 'terca', rotulo: 'Terça' },
  { valor: 'quarta', rotulo: 'Quarta' },
  { valor: 'quinta', rotulo: 'Quinta' },
  { valor: 'sexta', rotulo: 'Sexta' },
  { valor: 'sabado', rotulo: 'Sábado' },
] as const

const MENSAGEM_GENERICA = 'Não foi possível salvar o estabelecimento. Tente novamente.'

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
  categoria: string
}

type CampoDeTexto = Exclude<keyof Campos, 'diasFuncionamento' | 'fidelidade' | 'categoria'>

type Erros = Partial<Record<keyof Campos, string>>

type FormularioEstabelecimentoProps = {
  valoresIniciais?: ValoresIniciaisEstabelecimento
  fotoAtual?: string | null
  textoEnviar: string
  textoEnviando: string
  aoEnviar: (valores: ValoresEstabelecimento, foto?: File) => Promise<void>
  aoCancelar: () => void
}

function validarCoordenada(
  valor: string,
  rotulo: string,
  minimo: number,
  maximo: number,
): string | undefined {
  if (!valor.trim()) return `${rotulo} é obrigatória`

  const numero = Number(valor)
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) {
    return `${rotulo} deve estar entre ${minimo} e ${maximo}`
  }

  return undefined
}

function validar(campos: Campos): Erros {
  const erros: Erros = {
    nome: campos.nome.trim() ? undefined : 'Nome é obrigatório',
    razaoSocial: campos.razaoSocial.trim() ? undefined : 'Razão social é obrigatória',
    cnpj: validarCnpj(campos.cnpj),
    email: validarEmail(campos.email),
    endereco: campos.endereco.trim() ? undefined : 'Endereço é obrigatório',
    latitude: validarCoordenada(campos.latitude, 'Latitude', -90, 90),
    longitude: validarCoordenada(campos.longitude, 'Longitude', -180, 180),
    telefone: validarTelefone(campos.telefone),
    horarioAbertura: campos.horarioAbertura ? undefined : 'Horário de abertura é obrigatório',
    horarioFechamento: campos.horarioFechamento
      ? undefined
      : 'Horário de fechamento é obrigatório',
  }

  if (
    campos.horarioAbertura &&
    campos.horarioFechamento &&
    campos.horarioFechamento <= campos.horarioAbertura
  ) {
    erros.horarioFechamento = 'O fechamento deve ser depois da abertura'
  }

  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem)) as Erros
}

function camposIniciais(valores: ValoresIniciaisEstabelecimento = {}): Campos {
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
    categoria: valores.categoria ?? '',
  }
}

export function FormularioEstabelecimento({
  valoresIniciais,
  fotoAtual,
  textoEnviar,
  textoEnviando,
  aoEnviar,
  aoCancelar,
}: FormularioEstabelecimentoProps) {
  const descricaoId = useId()
  const fidelidadeId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const focarPrimeiroErro = useRef(false)
  const [campos, setCampos] = useState<Campos>(() => camposIniciais(valoresIniciais))
  const [erros, setErros] = useState<Erros>({})
  const [erroServidor, setErroServidor] = useState<string>()
  const [enviando, setEnviando] = useState(false)
  const [foto, setFoto] = useState<File>()
  const [erroFoto, setErroFoto] = useState<string>()

  useEffect(() => {
    if (!focarPrimeiroErro.current) return
    focarPrimeiroErro.current = false
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [erros])

  const escolherFoto = (arquivo: File) => {
    const erro = validarArquivoFoto(arquivo)
    setErroFoto(erro)
    if (!erro) setFoto(arquivo)
  }

  const descartarFoto = () => {
    setFoto(undefined)
    setErroFoto(undefined)
  }

  const aoAlterar =
    (campo: CampoDeTexto) => (evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      let valor = evento.target.value
      if (campo === 'cnpj') valor = mascararCnpj(valor)
      if (campo === 'telefone') valor = mascararTelefone(valor)

      setCampos((atuais) => ({ ...atuais, [campo]: valor }))
      if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }))
    }

  const alternarDia = (dia: string) => {
    setCampos((atuais) => ({
      ...atuais,
      diasFuncionamento: atuais.diasFuncionamento.includes(dia)
        ? atuais.diasFuncionamento.filter((atual) => atual !== dia)
        : [...atuais.diasFuncionamento, dia],
    }))
  }

  const aoSubmeter = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setErroServidor(undefined)

    const novosErros = validar(campos)
    if (Object.keys(novosErros).length > 0) {
      focarPrimeiroErro.current = true
      setErros(novosErros)
      return
    }
    setErros({})

    setEnviando(true)
    try {
      await aoEnviar(
        {
          nome: campos.nome,
          razaoSocial: campos.razaoSocial,
          cnpj: somenteAlfanumericos(campos.cnpj),
          email: campos.email,
          endereco: campos.endereco,
          latitude: Number(campos.latitude),
          longitude: Number(campos.longitude),
          telefone: somenteDigitos(campos.telefone),
          horarioAbertura: campos.horarioAbertura,
          horarioFechamento: campos.horarioFechamento,
          diasFuncionamento: campos.diasFuncionamento,
          fidelidade: campos.fidelidade,
          descricao: campos.descricao.trim(),
          ...(campos.categoria ? { categoria: campos.categoria } : {}),
        },
        foto,
      )
    } catch (erro) {
      if (erro instanceof FotoEstabelecimentoError) {
        setFoto(undefined)
        setErroFoto(erro.message)
      } else if (erro instanceof EstabelecimentoError && erro.campo) {
        focarPrimeiroErro.current = true
        setErros({ [erro.campo]: erro.message })
      } else {
        setErroServidor(erro instanceof EstabelecimentoError ? erro.message : MENSAGEM_GENERICA)
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form ref={formRef} className={styles.form} onSubmit={aoSubmeter} noValidate>
      {erroServidor && (
        <Alert variant="error">
          <strong>{erroServidor}</strong>
        </Alert>
      )}

      <CampoFoto
        rotulo={foto || fotoAtual ? 'Trocar foto principal' : 'Escolher foto principal (opcional)'}
        descricao="Prévia da foto principal do estabelecimento"
        legenda="Foto principal (opcional)"
        dica="Aparece nos cards e no topo da página do estabelecimento."
        icone="loja"
        fotoAtual={fotoAtual}
        arquivo={foto}
        aoEscolher={escolherFoto}
        aoRemover={descartarFoto}
        erro={erroFoto}
      />
      <TextField
        label="Nome fantasia"
        name="nome"
        value={campos.nome}
        onChange={aoAlterar('nome')}
        error={erros.nome}
      />
      <TextField
        label="Razão social"
        name="razaoSocial"
        value={campos.razaoSocial}
        onChange={aoAlterar('razaoSocial')}
        error={erros.razaoSocial}
      />
      <TextField
        label="CNPJ"
        name="cnpj"
        autoCapitalize="characters"
        autoComplete="off"
        placeholder="00.000.000/0000-00"
        value={campos.cnpj}
        onChange={aoAlterar('cnpj')}
        error={erros.cnpj}
      />
      <TextField
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="contato@exemplo.com"
        value={campos.email}
        onChange={aoAlterar('email')}
        error={erros.email}
      />
      <TextField
        label="Endereço"
        name="endereco"
        value={campos.endereco}
        onChange={aoAlterar('endereco')}
        error={erros.endereco}
      />
      <TextField
        label="Latitude"
        name="latitude"
        inputMode="decimal"
        placeholder="-19.920382"
        value={campos.latitude}
        onChange={aoAlterar('latitude')}
        error={erros.latitude}
      />
      <TextField
        label="Longitude"
        name="longitude"
        inputMode="decimal"
        placeholder="-43.938004"
        value={campos.longitude}
        onChange={aoAlterar('longitude')}
        error={erros.longitude}
      />
      <TextField
        label="Telefone"
        name="telefone"
        type="tel"
        inputMode="numeric"
        placeholder="(00) 00000-0000"
        value={campos.telefone}
        onChange={aoAlterar('telefone')}
        error={erros.telefone}
      />
      <TextField
        label="Horário de abertura"
        name="horarioAbertura"
        type="time"
        value={campos.horarioAbertura}
        onChange={aoAlterar('horarioAbertura')}
        error={erros.horarioAbertura}
      />
      <TextField
        label="Horário de fechamento"
        name="horarioFechamento"
        type="time"
        value={campos.horarioFechamento}
        onChange={aoAlterar('horarioFechamento')}
        error={erros.horarioFechamento}
      />

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Categoria principal</legend>
        <p className={styles.dica}>Ajuda os clientes a encontrarem você nos filtros da busca.</p>
        <div className={styles.diasGrid} role="radiogroup" aria-label="Categoria principal">
          {CATEGORIAS.map(({ valor, rotulo }) => (
            <label key={valor} className={styles.checkbox}>
              <input
                type="radio"
                name="categoria"
                checked={campos.categoria === valor}
                onChange={() => setCampos((atuais) => ({ ...atuais, categoria: valor }))}
              />
              <span>{rotulo}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Dias de funcionamento</legend>
        <div className={styles.diasGrid}>
          {DIAS_SEMANA.map(({ valor, rotulo }) => (
            <label key={valor} className={styles.checkbox}>
              <input
                type="checkbox"
                checked={campos.diasFuncionamento.includes(valor)}
                onChange={() => alternarDia(valor)}
              />
              <span>{rotulo}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Programa de fidelidade</legend>
        <p className={styles.dica}>
          Seus clientes acumulam pontos a cada atendimento concluído e podem trocá-los por prêmios do
          estabelecimento.
        </p>
        <div className={styles.pergunta} role="radiogroup" aria-labelledby={fidelidadeId}>
          <span id={fidelidadeId}>Deseja participar?</span>
          {[
            { rotulo: 'Sim', valor: true },
            { rotulo: 'Não', valor: false },
          ].map(({ rotulo, valor }) => (
            <label key={rotulo} className={styles.checkbox}>
              <input
                type="radio"
                name="fidelidade"
                checked={campos.fidelidade === valor}
                onChange={() => setCampos((atuais) => ({ ...atuais, fidelidade: valor }))}
              />
              <span>{rotulo}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.campo}>
        <label htmlFor={descricaoId} className={styles.rotulo}>
          Descrição (opcional)
        </label>
        <textarea
          id={descricaoId}
          name="descricao"
          className={styles.descricao}
          rows={4}
          value={campos.descricao}
          onChange={aoAlterar('descricao')}
        />
      </div>

      <div className={styles.acoes}>
        <ActionButton variant="secondary" disabled={enviando} onClick={aoCancelar}>
          Cancelar
        </ActionButton>
        <ActionButton type="submit" loading={enviando} loadingText={textoEnviando}>
          {textoEnviar}
        </ActionButton>
      </div>
    </form>
  )
}
