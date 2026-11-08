import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import {
  criarDisponibilidade,
  criarMinhaDisponibilidade,
  listarDisponibilidades,
  listarMinhasDisponibilidades,
  mensagemDeErroDaAgenda,
  removerMinhaDisponibilidade,
  removerDisponibilidade,
  type DisponibilidadeSemanal,
} from '../../services/agendaProfissionalService'
import { consultarPerfil } from '../../services/perfilProfissionalService'
import { type Funcionamento, horaCurta, validarHorario } from '../../utils/horarios'
import styles from './HorariosProfissional.module.css'

const DIAS = [
  'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
  'Quinta-feira', 'Sexta-feira', 'Sábado',
]

export function HorariosProfissional() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [disponibilidades, setDisponibilidades] = useState<DisponibilidadeSemanal[]>([])
  const [diaSemana, setDiaSemana] = useState(1)
  const [horaInicio, setHoraInicio] = useState('08:00')
  const [horaFim, setHoraFim] = useState('20:00')
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [removendo, setRemovendo] = useState<string>()
  const [erro, setErro] = useState('')
  const [funcionamento, setFuncionamento] = useState<Funcionamento>()

  useEffect(() => {
    const carregar = id ? listarDisponibilidades(id) : listarMinhasDisponibilidades()
    carregar.then(setDisponibilidades).catch(() => setErro('Não foi possível carregar os horários.')).finally(() => setCarregando(false))
  }, [id])

  useEffect(() => {
    if (id) return
    consultarPerfil()
      .then(({ horarioAbertura, horarioFechamento }) => setFuncionamento({ horarioAbertura, horarioFechamento }))
      .catch(() => setFuncionamento(undefined))
  }, [id])

  async function adicionar() {
    if (salvando) return
    const invalido = validarHorario({ diaSemana, horaInicio, horaFim }, disponibilidades, funcionamento)
    if (invalido) {
      setErro(invalido)
      return
    }
    setSalvando(true)
    setErro('')
    try {
      const nova = id
        ? await criarDisponibilidade(id, { diaSemana, horaInicio, horaFim })
        : await criarMinhaDisponibilidade({ diaSemana, horaInicio, horaFim })
      setDisponibilidades((atuais) => [...atuais, nova].sort((a, b) => a.diaSemana - b.diaSemana || a.horaInicio.localeCompare(b.horaInicio)))
    } catch (falha) {
      setErro(mensagemDeErroDaAgenda(falha, 'Não foi possível adicionar o horário.'))
    } finally {
      setSalvando(false)
    }
  }

  async function remover(idDisponibilidade: string) {
    setRemovendo(idDisponibilidade)
    setErro('')
    try {
      if (id) await removerDisponibilidade(idDisponibilidade)
      else await removerMinhaDisponibilidade(idDisponibilidade)
      setDisponibilidades((atuais) => atuais.filter((item) => item.id !== idDisponibilidade))
    } catch {
      setErro('Não foi possível remover o horário.')
    } finally {
      setRemovendo(undefined)
    }
  }

  return (
    <section className={styles.pagina}>
      <header className={styles.cabecalho}>
        <div>
          <h1>{id ? 'Horários do profissional' : 'Minha disponibilidade'}</h1>
          <p>Esses horários serão usados para calcular os horários disponíveis para agendamento.</p>
        </div>
        <ActionButton variant="secondary" onClick={() => navigate(id ? '/gestor/profissionais' : '/agenda')}>Voltar</ActionButton>
      </header>

      <section className={styles.painel}>
        <h2>Adicionar horário semanal</h2>
        {funcionamento && <p className={styles.funcionamento}>
          Funcionamento do estabelecimento: {horaCurta(funcionamento.horarioAbertura)} às {horaCurta(funcionamento.horarioFechamento)}
        </p>}
        <div className={styles.formulario}>
          <label>Dia da semana
            <select value={diaSemana} onChange={(evento) => setDiaSemana(Number(evento.target.value))}>
              {DIAS.map((dia, indice) => <option key={dia} value={indice}>{dia}</option>)}
            </select>
          </label>
          <label>Início
            <input type="time" value={horaInicio} onChange={(evento) => setHoraInicio(evento.target.value)} />
          </label>
          <label>Fim
            <input type="time" value={horaFim} onChange={(evento) => setHoraFim(evento.target.value)} />
          </label>
        </div>
        <ActionButton fullWidth loading={salvando} loadingText="Adicionando..." onClick={() => void adicionar()}>
          Adicionar horário
        </ActionButton>
      </section>

      {erro && <Alert variant="error">{erro}</Alert>}
      <section className={styles.painel}>
        <h2>Disponibilidade cadastrada</h2>
        {carregando ? <p>Carregando horários...</p> : disponibilidades.length === 0 ? <p>Nenhum horário semanal cadastrado.</p> :
          <ul className={styles.lista}>
            {disponibilidades.map((item) => <li key={item.id}>
              <div><strong>{DIAS[item.diaSemana]}</strong><span>{item.horaInicio.slice(0, 5)} às {item.horaFim.slice(0, 5)}</span></div>
              <ActionButton variant="dangerOutline" disabled={removendo === item.id} onClick={() => void remover(item.id)}>
                {removendo === item.id ? 'Removendo...' : 'Remover'}
              </ActionButton>
            </li>)}
          </ul>}
      </section>
    </section>
  )
}