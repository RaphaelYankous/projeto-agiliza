import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import { AnimatePresence, motion } from 'motion/react'
import { ActionButton } from '../../components/ActionButton'
import { Alert } from '../../components/Alert'
import { Carregando } from '../../components/Carregando'
import { ConfirmarDialogo } from '../../components/ConfirmarDialogo'
import { EstadoVazio } from '../../components/EstadoVazio'
import { Icone } from '../../components/Icone'
import { TextField } from '../../components/TextField'
import { avisar } from '../../services/aviso'
import { criarBloqueio, listarBloqueios, removerBloqueio, type Bloqueio } from '../../services/agendaProfissionalService'
import styles from './Bloqueios.module.css'

function dataHoje() {
  const data = new Date()
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`
}

function descreverErro(erro: unknown) {
  if (isAxiosError(erro)) {
    if (erro.response?.status === 404) return 'Sua conta ainda não está vinculada a um profissional. Peça ao gestor para cadastrar seu vínculo no estabelecimento.'
    if (erro.response?.status === 409) return 'Já existe um agendamento ou bloqueio neste período.'
    if (erro.response?.status === 400) return 'Verifique a data e o período informado.'
    if (erro.response?.status === 403) return 'Sua conta não tem permissão para acessar os bloqueios.'
    if (!erro.response) return 'Não foi possível conectar ao servidor. Tente novamente em instantes.'
  }
  return 'Não foi possível acessar os bloqueios. Tente novamente.'
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

function partesDaData(dataIso: string) {
  const data = new Date(`${dataIso}T12:00:00`)
  return { dia: String(data.getDate()).padStart(2, '0'), mes: MESES[data.getMonth()], semana: DIAS[data.getDay()] }
}

function ordenar(lista: Bloqueio[]) {
  return [...lista].sort((a, b) => a.data.localeCompare(b.data) || (a.horaInicio ?? '').localeCompare(b.horaInicio ?? ''))
}

export function Bloqueios() {
  const [data, setData] = useState(dataHoje)
  const [diaInteiro, setDiaInteiro] = useState(false)
  const [horaInicio, setHoraInicio] = useState('09:00')
  const [horaFim, setHoraFim] = useState('10:00')
  const [motivo, setMotivo] = useState('')
  const [bloqueios, setBloqueios] = useState<Bloqueio[]>([])
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [removendo, setRemovendo] = useState(false)
  const [confirmando, setConfirmando] = useState<Bloqueio | null>(null)
  const [erro, setErro] = useState('')
  const [falhaListagem, setFalhaListagem] = useState(false)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let cancelado = false
    listarBloqueios().then((lista) => {
      if (!cancelado) { setBloqueios(ordenar(lista)); setErro(''); setFalhaListagem(false); setCarregando(false) }
    }).catch((falha: unknown) => {
      if (!cancelado) { setErro(descreverErro(falha)); setFalhaListagem(true); setCarregando(false) }
    })
    return () => { cancelado = true }
  }, [tentativa])

  const hoje = dataHoje()
  const { proximos, anteriores } = useMemo(() => ({
    proximos: bloqueios.filter((item) => item.data >= hoje),
    anteriores: bloqueios.filter((item) => item.data < hoje).reverse(),
  }), [bloqueios, hoje])

  function tentarNovamente() {
    setCarregando(true)
    setErro('')
    setTentativa((valor) => valor + 1)
  }

  async function adicionar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErro('')
    if (!diaInteiro && horaFim <= horaInicio) {
      setErro('O horário final precisa ser posterior ao inicial.')
      return
    }
    setSalvando(true)
    try {
      const salvo = await criarBloqueio(data, diaInteiro ? undefined : horaInicio, diaInteiro ? undefined : horaFim, motivo.trim())
      setBloqueios((atuais) => ordenar([...atuais, salvo]))
      setMotivo('')
      avisar.sucesso('Bloqueio registrado', 'Ele também aparece na agenda do dia.')
    } catch (falha) {
      setErro(descreverErro(falha))
    } finally {
      setSalvando(false)
    }
  }

  async function confirmarExclusao() {
    if (!confirmando) return
    setErro('')
    setRemovendo(true)
    try {
      await removerBloqueio(confirmando.id)
      setBloqueios((atuais) => atuais.filter((item) => item.id !== confirmando.id))
      avisar.sucesso('Bloqueio removido', 'O horário voltou a ficar disponível.')
      setConfirmando(null)
    } catch (falha) {
      setErro(descreverErro(falha))
      setConfirmando(null)
    } finally {
      setRemovendo(false)
    }
  }

  function renderizarItem(item: Bloqueio, passado = false) {
    const { dia, mes, semana } = partesDaData(item.data)
    const periodo = item.horaInicio && item.horaFim ? `${item.horaInicio.slice(0, 5)}–${item.horaFim.slice(0, 5)}` : 'Dia inteiro'
    return (
      <motion.li
        key={item.id}
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -16 }}
        className={[styles.item, passado ? styles.passado : ''].join(' ')}
      >
        <span className={styles.data} aria-hidden="true">
          <strong>{dia}</strong>
          <small>{mes}</small>
        </span>
        <div className={styles.detalhes}>
          <strong>{new Intl.DateTimeFormat('pt-BR').format(new Date(`${item.data}T12:00:00`))} · {semana}</strong>
          <span className={[styles.periodo, item.horaInicio ? '' : styles.diaInteiro].join(' ')}>
            <Icone nome="relogio" tamanho={14} />
            {periodo}
          </span>
          {item.motivo && <span className={styles.motivo}>Motivo: {item.motivo}</span>}
        </div>
        <button
          type="button"
          className={styles.excluir}
          onClick={() => setConfirmando(item)}
          disabled={removendo}
          aria-label={`Excluir bloqueio de ${item.data}`}
          title="Excluir bloqueio"
        >
          <Icone nome="lixeira" tamanho={18} />
        </button>
      </motion.li>
    )
  }

  return <section className={styles.pagina}>
    <header className={styles.cabecalho}>
      <h1>Bloqueios</h1>
      <p className={styles.introducao}>Registre folgas, pausas e imprevistos. Os horários bloqueados somem da agenda dos clientes.</p>
    </header>

    {erro && <div className={styles.alerta}><Alert variant="error">{erro}</Alert></div>}

    <div className={styles.grade}>
      <form className={styles.formulario} onSubmit={(evento) => void adicionar(evento)}>
        <div className={styles.tituloCartao}>
          <span className={styles.seloIcone} aria-hidden="true"><Icone nome="bloqueio" tamanho={18} /></span>
          <h2>Novo bloqueio</h2>
        </div>
        <TextField label="Data" type="date" required value={data} onChange={(evento) => setData(evento.target.value)} />
        <label className={styles.interruptor}>
          <input type="checkbox" checked={diaInteiro} onChange={(evento) => setDiaInteiro(evento.target.checked)} />
          <span className={styles.trilho} aria-hidden="true"><span className={styles.bolinha} /></span>
          Bloquear o dia inteiro
        </label>
        <AnimatePresence initial={false}>
          {!diaInteiro && (
            <motion.div
              className={styles.horarios}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <TextField label="Início" type="time" required value={horaInicio} onChange={(evento) => setHoraInicio(evento.target.value)} />
              <TextField label="Fim" type="time" required value={horaFim} onChange={(evento) => setHoraFim(evento.target.value)} />
            </motion.div>
          )}
        </AnimatePresence>
        <TextField label="Motivo" maxLength={255} value={motivo} onChange={(evento) => setMotivo(evento.target.value)} placeholder="Ex.: almoço, folga, consulta" />
        <ActionButton type="submit" fullWidth loading={salvando} loadingText="Salvando..." disabled={carregando}>
          Adicionar bloqueio
        </ActionButton>
      </form>

      <div className={styles.lista}>
        <div className={styles.tituloCartao}>
          <h2>Bloqueios registrados</h2>
          {!carregando && !falhaListagem && bloqueios.length > 0 && <span className={styles.contador}>{proximos.length} próximos</span>}
        </div>
        {carregando ? <Carregando texto="Carregando bloqueios..." variante="lista" quantidade={3} /> :
          falhaListagem ? (
            <EstadoVazio icone="erro" titulo="Não foi possível consultar os bloqueios." compacto
              acao={<ActionButton variant="outline" onClick={tentarNovamente}>Tentar novamente</ActionButton>} />
          ) :
          bloqueios.length === 0 ? (
            <EstadoVazio icone="agenda" titulo="Nenhum bloqueio registrado." compacto>
              Sua agenda está totalmente aberta. Use o formulário para reservar uma pausa ou folga.
            </EstadoVazio>
          ) : (
            <>
              {proximos.length > 0 && <ul className={styles.itens}><AnimatePresence>{proximos.map((item) => renderizarItem(item))}</AnimatePresence></ul>}
              {anteriores.length > 0 && (
                <>
                  <p className={styles.subtitulo}>Anteriores</p>
                  <ul className={styles.itens}><AnimatePresence>{anteriores.map((item) => renderizarItem(item, true))}</AnimatePresence></ul>
                </>
              )}
            </>
          )}
      </div>
    </div>

    {confirmando && (
      <ConfirmarDialogo
        titulo="Remover bloqueio?"
        perigo
        textoConfirmar="Remover"
        carregando={removendo}
        aoConfirmar={() => void confirmarExclusao()}
        aoCancelar={() => setConfirmando(null)}
      >
        O horário de {new Intl.DateTimeFormat('pt-BR').format(new Date(`${confirmando.data}T12:00:00`))} voltará a ficar disponível para agendamentos.
      </ConfirmarDialogo>
    )}
  </section>
}
