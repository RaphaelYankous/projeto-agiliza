import { useState, type ChangeEvent, type FormEvent } from 'react'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import { AvisoSemEstabelecimento } from '../../components/AvisoSemEstabelecimento'
import { SelecaoEstabelecimento } from '../../components/SelecaoEstabelecimento'
import { TextField } from '../../components/TextField'
import { useEstabelecimentosDoGestor } from '../../hooks/useEstabelecimentosDoGestor'
import { ServicoError, cadastrarServico } from '../../services/servicosService'
import { mascararInteiro, mascararMoeda, somenteDigitos } from '../../utils/mascaras'
import { validarObrigatorio } from '../../utils/validacao'
import styles from './Servicos.module.css'

type Campos = {
  nome: string
  preco: string
  duracao: string
  descricao: string
  pontoFidelidade: string
}

const CAMPOS_VAZIOS: Campos = {
  nome: '',
  preco: '',
  duracao: '',
  descricao: '',
  pontoFidelidade: '0',
}

type Erros = Partial<Record<keyof Campos, string>>

function validarPositivo(valor: string, mensagemVazio: string, mensagemInvalido: string): string | undefined {
  if (valor.trim() === '') return mensagemVazio
  return Number(somenteDigitos(valor)) > 0 ? undefined : mensagemInvalido
}

function validar(campos: Campos): Erros {
  const erros: Erros = {
    nome: validarObrigatorio(campos.nome),
    preco: validarPositivo(campos.preco, 'Campo obrigatório.', 'Informe um preço maior que zero.'),
    duracao: validarPositivo(campos.duracao, 'Campo obrigatório.', 'Informe a duração em minutos.'),
    descricao: validarObrigatorio(campos.descricao),
  }
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem)) as Erros
}

export function Servicos() {
  const estado = useEstabelecimentosDoGestor()
  const [estabelecimentoId, setEstabelecimentoId] = useState('')
  const [campos, setCampos] = useState<Campos>(CAMPOS_VAZIOS)
  const [erros, setErros] = useState<Erros>({})
  const [erroServidor, setErroServidor] = useState<string>()
  const [sucesso, setSucesso] = useState<string>()
  const [enviando, setEnviando] = useState(false)

  const estabelecimentoSelecionado =
    estabelecimentoId ||
    (estado.status === 'pronto' && estado.estabelecimentos.length > 0
      ? estado.estabelecimentos[0].id
      : '')

  const aoAlterar = (campo: keyof Campos) => (evento: ChangeEvent<HTMLInputElement>) => {
    let valor = evento.target.value
    if (campo === 'preco') valor = mascararMoeda(valor)
    if (campo === 'duracao' || campo === 'pontoFidelidade') valor = mascararInteiro(valor)

    setCampos((atuais) => ({ ...atuais, [campo]: valor }))
    if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  const aoSubmeter = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setErroServidor(undefined)
    setSucesso(undefined)

    const novosErros = validar(campos)
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    if (!estabelecimentoSelecionado) {
      setErroServidor('Selecione o estabelecimento para cadastrar o serviço.')
      return
    }

    setEnviando(true)
    try {
      const servico = await cadastrarServico(estabelecimentoSelecionado, {
        nome: campos.nome,
        preco: Number(somenteDigitos(campos.preco)),
        descricao: campos.descricao,
        duracao: Number(somenteDigitos(campos.duracao)),
        pontoFidelidade:
          campos.pontoFidelidade.trim() === '' ? 0 : Number(somenteDigitos(campos.pontoFidelidade)),
      })
      setSucesso(`Serviço ${servico.nome} cadastrado com sucesso.`)
      setCampos(CAMPOS_VAZIOS)
      setErros({})
    } catch (erro) {
      setErroServidor(
        erro instanceof ServicoError ? erro.message : 'Ocorreu um erro inesperado. Tente novamente.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <h1 className={styles.titulo}>Serviços</h1>
      </header>

      {estado.status === 'carregando' && <p className={styles.carregando}>Carregando…</p>}
      {estado.status === 'erro' && (
        <Alert variant="error">
          Não foi possível carregar os seus estabelecimentos. Tente novamente mais tarde.
        </Alert>
      )}
      {estado.status === 'semEstabelecimento' && <AvisoSemEstabelecimento />}

      {sucesso && <Alert variant="success">{sucesso}</Alert>}

      {estado.status === 'pronto' && (
        <>
          <section className={styles.cartao}>
            <SelecaoEstabelecimento
              opcoes={estado.estabelecimentos}
              valor={estabelecimentoSelecionado}
              aoSelecionar={setEstabelecimentoId}
            />
          </section>

          <section className={styles.cartao}>
            <h2 className={styles.tituloCartao}>Novo serviço</h2>
            <p className={styles.instrucao}>
              Monte o catálogo do estabelecimento com preços e duração.
            </p>

            {erroServidor && (
              <div className={styles.alerta}>
                <Alert variant="error">{erroServidor}</Alert>
              </div>
            )}

            <form className={styles.formulario} onSubmit={aoSubmeter} noValidate>
              <TextField
                label="Nome"
                name="nome"
                autoComplete="off"
                value={campos.nome}
                onChange={aoAlterar('nome')}
                error={erros.nome}
              />

              <div className={styles.linha}>
                <TextField
                  label="Preço (R$)"
                  name="preco"
                  inputMode="numeric"
                  placeholder="0,00"
                  value={campos.preco}
                  onChange={aoAlterar('preco')}
                  error={erros.preco}
                />
                <TextField
                  label="Duração (minutos)"
                  name="duracao"
                  inputMode="numeric"
                  placeholder="0"
                  value={campos.duracao}
                  onChange={aoAlterar('duracao')}
                  error={erros.duracao}
                />
              </div>

              <TextField
                label="Descrição"
                name="descricao"
                autoComplete="off"
                value={campos.descricao}
                onChange={aoAlterar('descricao')}
                error={erros.descricao}
              />

              <TextField
                label="Pontos de fidelidade"
                name="pontoFidelidade"
                inputMode="numeric"
                placeholder="0"
                value={campos.pontoFidelidade}
                onChange={aoAlterar('pontoFidelidade')}
                error={erros.pontoFidelidade}
              />

              <div className={styles.acao}>
                <ActionButton
                  type="submit"
                  fullWidth
                  loading={enviando}
                  loadingText="Cadastrando…"
                >
                  Cadastrar serviço
                </ActionButton>
              </div>
            </form>
          </section>
        </>
      )}
    </section>
  )
}
