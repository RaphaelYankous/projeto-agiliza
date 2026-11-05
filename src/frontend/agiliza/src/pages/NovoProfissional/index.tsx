import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import type { AvisoNavegacao } from '../../components/AppLayout'
import { AvisoSemEstabelecimento } from '../../components/AvisoSemEstabelecimento'
import { SelecaoChips, type OpcaoChip } from '../../components/SelecaoChips'
import { TextField } from '../../components/TextField'
import { useEstabelecimentoDoGestor } from '../../hooks/useEstabelecimentoDoGestor'
import {
  CadastroProfissionalError,
  cadastrarProfissional,
  listarServicos,
  type DadosNovoProfissional,
  type EstabelecimentoDoGestor,
} from '../../services/profissionaisService'
import { mascararCpf, mascararTelefone } from '../../utils/mascaras'
import {
  validarCpf,
  validarEmail,
  validarObrigatorio,
  validarSenha,
  validarTelefone,
} from '../../utils/validacao'
import styles from './NovoProfissional.module.css'

type Campos = Omit<DadosNovoProfissional, 'servicoIds'>
type Erros = Partial<Record<keyof Campos | 'servicoIds', string>>

type EstadoServicos =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'pronto'; opcoes: OpcaoChip[] }

const CAMPOS_VAZIOS: Campos = {
  nome: '',
  sobrenome: '',
  email: '',
  cpf: '',
  telefone: '',
  senha: '',
}

function validar(campos: Campos, servicoIds: string[]): Erros {
  const erros: Erros = {
    nome: validarObrigatorio(campos.nome),
    sobrenome: validarObrigatorio(campos.sobrenome),
    email: validarEmail(campos.email),
    cpf: validarCpf(campos.cpf),
    telefone: validarTelefone(campos.telefone),
    senha: validarSenha(campos.senha),
    servicoIds: servicoIds.length === 0 ? 'Selecione ao menos um serviço.' : undefined,
  }
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem)) as Erros
}

function Formulario({ estabelecimento }: { estabelecimento: EstabelecimentoDoGestor }) {
  const navigate = useNavigate()
  const [campos, setCampos] = useState<Campos>(CAMPOS_VAZIOS)
  const [servicoIds, setServicoIds] = useState<string[]>([])
  const [servicos, setServicos] = useState<EstadoServicos>({ status: 'carregando' })
  const [erros, setErros] = useState<Erros>({})
  const [erroServidor, setErroServidor] = useState<string>()
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    let ativo = true

    listarServicos(estabelecimento.id)
      .then((lista) => {
        if (!ativo) return
        setServicos({
          status: 'pronto',
          opcoes: lista.map((servico) => ({ valor: servico.id, rotulo: servico.nome })),
        })
      })
      .catch(() => {
        if (ativo) setServicos({ status: 'erro' })
      })

    return () => {
      ativo = false
    }
  }, [estabelecimento.id])

  const aoAlterar = (campo: keyof Campos) => (evento: ChangeEvent<HTMLInputElement>) => {
    let valor = evento.target.value
    if (campo === 'cpf') valor = mascararCpf(valor)
    if (campo === 'telefone') valor = mascararTelefone(valor)

    setCampos((atuais) => ({ ...atuais, [campo]: valor }))
    if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  const aoSelecionarServicos = (selecionados: string[]) => {
    setServicoIds(selecionados)
    if (erros.servicoIds) setErros((atuais) => ({ ...atuais, servicoIds: undefined }))
  }

  const aoEnviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setErroServidor(undefined)

    const novosErros = validar(campos, servicoIds)
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    setEnviando(true)
    try {
      await cadastrarProfissional(estabelecimento.id, { ...campos, servicoIds })
      const aviso: AvisoNavegacao = {
        tipo: 'success',
        mensagem: `Profissional ${campos.nome.trim()} ${campos.sobrenome.trim()} cadastrado com sucesso.`,
      }
      navigate('/', { state: { aviso } })
    } catch (erro) {
      if (erro instanceof CadastroProfissionalError && erro.campo) {
        const campo = erro.campo
        setErros((atuais) => ({ ...atuais, [campo]: erro.message }))
      } else {
        setErroServidor(
          erro instanceof CadastroProfissionalError ? erro.message : 'Ocorreu um erro inesperado. Tente novamente.',
        )
      }
      setEnviando(false)
    }
  }

  const semServicos = servicos.status === 'pronto' && servicos.opcoes.length === 0

  return (
    <form className={styles.cartao} onSubmit={aoEnviar} noValidate>
      {erroServidor && <Alert variant="error">{erroServidor}</Alert>}

      <div className={styles.linha}>
        <TextField
          label="Nome"
          name="nome"
          autoComplete="off"
          value={campos.nome}
          onChange={aoAlterar('nome')}
          error={erros.nome}
        />
        <TextField
          label="Sobrenome"
          name="sobrenome"
          autoComplete="off"
          value={campos.sobrenome}
          onChange={aoAlterar('sobrenome')}
          error={erros.sobrenome}
        />
      </div>

      <TextField
        label="E-mail"
        name="email"
        type="email"
        autoComplete="off"
        value={campos.email}
        onChange={aoAlterar('email')}
        error={erros.email}
      />

      <div className={styles.linha}>
        <TextField
          label="CPF"
          name="cpf"
          inputMode="numeric"
          placeholder="000.000.000-00"
          value={campos.cpf}
          onChange={aoAlterar('cpf')}
          error={erros.cpf}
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
      </div>

      <TextField
        label="Senha de acesso"
        name="senha"
        type="password"
        autoComplete="new-password"
        placeholder="Mínimo de 6 caracteres"
        value={campos.senha}
        onChange={aoAlterar('senha')}
        error={erros.senha}
      />

      {servicos.status === 'carregando' && <p className={styles.carregando}>Carregando serviços…</p>}
      {servicos.status === 'erro' && (
        <Alert variant="error">Não foi possível carregar os serviços do estabelecimento.</Alert>
      )}
      {servicos.status === 'pronto' && (
        <SelecaoChips
          rotulo="Serviços"
          opcoes={servicos.opcoes}
          selecionados={servicoIds}
          onChange={aoSelecionarServicos}
          erro={erros.servicoIds}
          mensagemVazia="Nenhum serviço cadastrado no estabelecimento."
        />
      )}

      <div className={styles.acoes}>
        <ActionButton variant="secondary" onClick={() => navigate('/gestor/profissionais')}>
          Cancelar
        </ActionButton>
        <ActionButton
          type="submit"
          loading={enviando}
          loadingText="Cadastrando…"
          disabled={servicos.status !== 'pronto' || semServicos}
        >
          Cadastrar profissional
        </ActionButton>
      </div>
    </form>
  )
}

export function NovoProfissional() {
  const estado = useEstabelecimentoDoGestor()

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <h1 className={styles.titulo}>Novo profissional</h1>
        {estado.status === 'pronto' && (
          <p className={styles.instrucao}>Cadastre a equipe do seu estabelecimento.</p>
        )}
      </header>

      {estado.status === 'carregando' && <p className={styles.carregando}>Carregando…</p>}
      {estado.status === 'erro' && (
        <Alert variant="error">
          Não foi possível carregar o seu estabelecimento. Tente novamente mais tarde.
        </Alert>
      )}
      {estado.status === 'semEstabelecimento' && <AvisoSemEstabelecimento />}
      {estado.status === 'pronto' && <Formulario estabelecimento={estado.estabelecimento} />}
    </section>
  )
}
