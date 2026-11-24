import { useId, useState, type FormEvent } from 'react'
import {
  PremioRepetidoError,
  atualizarPremio,
  criarPremio,
  type Premio,
} from '../../services/premiosService'
import { mascararInteiro } from '../../utils/mascaras'
import { ActionButton } from '../ActionButton'
import { Alert } from '../Alert'
import { Modal } from '../Modal'
import { TextField } from '../TextField'
import styles from './ModalPremio.module.css'
import { validarPremio, type CamposPremio, type ErrosPremio } from './validacaoPremio'

type ServicoDoPremio = { id: string; nome: string }

type ModalPremioProps = {
  servicos: ServicoDoPremio[]
  premio?: Premio
  aoSalvar: () => void
  aoFechar: () => void
}

const PREMIO_REPETIDO = 'Já existe um prêmio com este desconto para este serviço.'
const ERRO_SALVAR = 'Não foi possível salvar o prêmio. Tente novamente.'

export function ModalPremio({ servicos, premio, aoSalvar, aoFechar }: ModalPremioProps) {
  const editando = Boolean(premio)
  const [campos, setCampos] = useState<CamposPremio>({
    servicoId: premio?.servico.id ?? '',
    desconto: premio ? String(premio.desconto) : '',
    pontos: premio ? String(premio.pontosNecessarios) : '',
  })
  const [erros, setErros] = useState<ErrosPremio>({})
  const [erroServidor, setErroServidor] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const selectId = useId()
  const erroServicoId = `${selectId}-erro`

  const alterar = (campo: keyof CamposPremio, valor: string) => {
    setCampos((atuais) => ({ ...atuais, [campo]: valor }))
    setErros((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  const salvar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const errosEncontrados = validarPremio(campos)
    setErros(errosEncontrados)
    setErroServidor(false)
    if (Object.keys(errosEncontrados).length > 0) return

    const dados = {
      servicoId: campos.servicoId,
      desconto: Number(campos.desconto),
      pontosNecessarios: Number(campos.pontos),
    }
    setSalvando(true)
    try {
      if (premio) await atualizarPremio(premio.id, dados)
      else await criarPremio(dados)
      aoSalvar()
    } catch (erro) {
      if (erro instanceof PremioRepetidoError) setErros({ desconto: PREMIO_REPETIDO })
      else setErroServidor(true)
      setSalvando(false)
    }
  }

  return (
    <Modal
      titulo={editando ? 'Editar prêmio' : 'Novo prêmio'}
      aoFechar={aoFechar}
      aoEnviar={(evento) => void salvar(evento)}
      fechamentoBloqueado={salvando}
    >
      <div className={styles.campo}>
        <label htmlFor={selectId} className={styles.rotulo}>
          Serviço
        </label>
        <select
          id={selectId}
          className={`${styles.select} ${erros.servicoId ? styles.comErro : ''}`}
          value={campos.servicoId}
          onChange={(evento) => alterar('servicoId', evento.target.value)}
          aria-invalid={erros.servicoId ? true : undefined}
          aria-describedby={erros.servicoId ? erroServicoId : undefined}
        >
          <option value="">Selecione um serviço</option>
          {servicos.map((servico) => (
            <option key={servico.id} value={servico.id}>
              {servico.nome}
            </option>
          ))}
        </select>
        {erros.servicoId && (
          <span id={erroServicoId} className={styles.erro}>
            {erros.servicoId}
          </span>
        )}
      </div>

      <TextField
        label="Desconto (%)"
        inputMode="numeric"
        value={campos.desconto}
        onChange={(evento) => alterar('desconto', mascararInteiro(evento.target.value, 3))}
        error={erros.desconto}
      />

      <div className={styles.campo}>
        <TextField
          label="Pontos necessários"
          inputMode="numeric"
          value={campos.pontos}
          onChange={(evento) => alterar('pontos', mascararInteiro(evento.target.value))}
          error={erros.pontos}
        />
        <p className={styles.dica}>Pontos descontados do saldo do cliente no resgate.</p>
      </div>

      {erroServidor && <Alert variant="error">{ERRO_SALVAR}</Alert>}

      <div className={styles.acoes}>
        <ActionButton variant="secondary" disabled={salvando} onClick={aoFechar}>
          Cancelar
        </ActionButton>
        <ActionButton type="submit" loading={salvando} loadingText="Salvando…">
          {editando ? 'Salvar alterações' : 'Salvar prêmio'}
        </ActionButton>
      </div>
    </Modal>
  )
}
