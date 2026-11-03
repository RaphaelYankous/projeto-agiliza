import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import { TextField } from '../../components/TextField'
import { cadastrarEstabelecimento } from '../../services/estabelecimentoService'
import styles from './CriarEstabelecimento.module.css'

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
}

const CAMPOS_OBRIGATORIOS: Campos = {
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
}

function validar(campos: Campos): string | null {
  if (!campos.nome) return 'Nome é obrigatório'
  if (!campos.razaoSocial) return 'Razão social é obrigatória'
  if (!campos.cnpj) return 'CNPJ é obrigatório'
  if (!campos.email) return 'E-mail é obrigatório'
  if (!campos.endereco) return 'Endereço é obrigatório'
  if (!campos.latitude) return 'Latitude é obrigatória'
  if (!campos.longitude) return 'Longitude é obrigatória'
  if (!campos.telefone) return 'Telefone é obrigatório'
  if (!campos.horarioAbertura) return 'Horário de abertura é obrigatório'
  if (!campos.horarioFechamento) return 'Horário de fechamento é obrigatório'
  return null
}

export function CriarEstabelecimento() {
  const navigate = useNavigate()
  const [campos, setCampos] = useState<Campos>(CAMPOS_OBRIGATORIOS)
  const [erros, setErros] = useState<Record<string, string>>({})
  const [sucesso, setSucesso] = useState(false)
  const [enviando, setEnviando] = useState(false)

  const aoAlterar = (campo: keyof Campos) => (evento: ChangeEvent<HTMLInputElement>) => {
    let valor = evento.target.value

    if (campo === 'cnpj') {
      valor = valor.replace(/\D/g, '')
    }
    if (campo === 'telefone') {
      valor = valor.replace(/\D/g, '')
    }

    setCampos((atuais) => ({ ...atuais, [campo]: valor }))
    if (erros[campo]) {
      setErros((atuais) => {
        const novo = { ...atuais }
        delete novo[campo]
        return novo
      })
    }
  }

  const alternarDia = (dia: string) => {
    setCampos((atuais) => {
      const jaTem = atuais.diasFuncionamento.includes(dia)
      return {
        ...atuais,
        diasFuncionamento: jaTem
          ? atuais.diasFuncionamento.filter((d) => d !== dia)
          : [...atuais.diasFuncionamento, dia],
      }
    })
  }

  const aoEnviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setErros({})

    const erroValidacao = validar(campos)
    if (erroValidacao) {
      setErros({ [erroValidacao]: erroValidacao })
      return
    }

    setEnviando(true)
    try {
      await cadastrarEstabelecimento({
        ...campos,
        latitude: Number(campos.latitude),
        longitude: Number(campos.longitude),
      })
      setSucesso(true)
      navigate('/gestor')
    } catch {
      setErros({ cnpj: 'Erro ao cadastrar estabelecimento. Tente novamente.' })
    } finally {
      setEnviando(false)
    }
  }

  if (sucesso) {
    return (
      <div className={styles.telaSucesso}>
        <h2>Estabelecimento criado com sucesso!</h2>
        <p>Seu estabelecimento agora está cadastrado no sistema.</p>
        <ActionButton onClick={() => navigate('/gestor')}>Voltar ao painel</ActionButton>
      </div>
    )
  }

  return (
    <div className={styles.tela}>
      <h2>Criar Estabelecimento</h2>

      {Object.keys(erros).length > 0 && (
        <Alert variant="error">
          <strong>Por favor, corrija os erros abaixo:</strong>
        </Alert>
      )}

      <form className={styles.form} onSubmit={aoEnviar} noValidate>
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
          inputMode="numeric"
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
          inputMode="numeric"
          placeholder="-19.920382"
          value={campos.latitude}
          onChange={aoAlterar('latitude')}
          error={erros.latitude}
        />
        <TextField
          label="Longitude"
          name="longitude"
          inputMode="numeric"
          placeholder="-43.938004"
          value={campos.longitude}
          onChange={aoAlterar('longitude')}
          error={erros.longitude}
        />
        <TextField
          label="Telefone"
          name="telefone"
          inputMode="numeric"
          placeholder="(00) 00000-0000"
          value={campos.telefone}
          onChange={aoAlterar('telefone')}
          error={erros.telefone}
        />
        <TextField
          label="Horário de abertura"
          name="horarioAbertura"
          placeholder="09:00"
          value={campos.horarioAbertura}
          onChange={aoAlterar('horarioAbertura')}
          error={erros.horarioAbertura}
        />
        <TextField
          label="Horário de fechamento"
          name="horarioFechamento"
          placeholder="20:00"
          value={campos.horarioFechamento}
          onChange={aoAlterar('horarioFechamento')}
          error={erros.horarioFechamento}
        />

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Dias de funcionamento</legend>
          <div className={styles.diasGrid}>
            {DIAS_SEMANA.map(({ valor, rotulo }) => (
              <label key={valor} className={styles.diaCheckbox}>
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

        <ActionButton type="submit" fullWidth loading={enviando} loadingText="Criando estabelecimento…">
          Criar estabelecimento
        </ActionButton>
      </form>
    </div>
  )
}