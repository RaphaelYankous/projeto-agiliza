import { act, fireEvent, render, screen, within } from '@testing-library/react-native'
import { RefreshControl, ScrollView, Text } from 'react-native'
import { respondendo } from '@/testes/api'
import { api } from '@/services/api'
import type { Disponibilidade } from '@/services/disponibilidadesService'
import { EditorHorarios } from './EditorHorarios'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/components/CampoHora/CampoHora', () => jest.requireActual('@/testes/CampoHoraFalso'))

const FUNCIONAMENTO = { horarioAbertura: '08:00:00', horarioFechamento: '20:00:00' }
const SEGUNDA_MANHA: Disponibilidade = { id: 'd-1', diaSemana: 1, horaInicio: '09:00:00', horaFim: '12:00:00' }
const SEGUNDA_TARDE: Disponibilidade = { id: 'd-2', diaSemana: 1, horaInicio: '13:00:00', horaFim: '18:00:00' }
const DOMINGO: Disponibilidade = { id: 'd-3', diaSemana: 0, horaInicio: '14:00:00', horaFim: '18:00:00' }
const VAZIO = 'Nenhum horário semanal cadastrado. Sem horário, o profissional não aparece para os clientes.'
const scrollToMock = jest.mocked(ScrollView.prototype.scrollTo)

async function erroDaApi(status: number, data?: unknown) {
  const original = api.defaults.adapter
  api.defaults.adapter = respondendo(status, data)
  const erro = await api.get('/qualquer').catch((falha: unknown) => falha)
  api.defaults.adapter = original
  return erro
}

function pendente() {
  let concluir: () => void = () => undefined
  let falhar: (erro: unknown) => void = () => undefined
  const promessa = new Promise<void>((resolver, rejeitar) => {
    concluir = resolver
    falhar = rejeitar
  })
  return { promessa, concluir, falhar }
}

async function renderizar({
  horarios = [SEGUNDA_MANHA],
  funcionamento = FUNCIONAMENTO,
  aoAdicionar = jest.fn().mockResolvedValue(undefined),
  aoRemover = jest.fn().mockResolvedValue(undefined),
}: {
  horarios?: Disponibilidade[]
  funcionamento?: typeof FUNCIONAMENTO | null
  aoAdicionar?: jest.Mock
  aoRemover?: jest.Mock
} = {}) {
  const props = { funcionamento: funcionamento ?? undefined, textoVazio: VAZIO, aoAdicionar, aoRemover }
  const resultado = await render(<EditorHorarios horarios={horarios} {...props} />)
  const trocarHorarios = (novos: Disponibilidade[]) =>
    resultado.rerender(<EditorHorarios horarios={novos} {...props} />)
  return { aoAdicionar, aoRemover, trocarHorarios }
}

async function escolher({ dia, inicio, fim }: { dia?: string; inicio?: string; fim?: string }) {
  if (dia) await fireEvent.press(screen.getByRole('radio', { name: dia }))
  if (inicio) await fireEvent.changeText(screen.getByLabelText('Início'), inicio)
  if (fim) await fireEvent.changeText(screen.getByLabelText('Fim'), fim)
}

const adicionar = () => fireEvent.press(screen.getByRole('button', { name: 'Adicionar horário' }))
const itens = () => within(screen.getByTestId('lista-horarios')).getAllByRole('button')
const textosDaLista = () =>
  within(screen.getByTestId('lista-horarios'))
    .getAllByText(/-feira|Domingo|Sábado|às/)
    .map((texto) => texto.props.children)

describe('EditorHorarios', () => {
  beforeEach(() => {
    scrollToMock.mockClear()
  })

  describe('formulário', () => {
    it('mostra o texto de apoio, o título e o funcionamento do estabelecimento', async () => {
      await renderizar()

      expect(
        screen.getByText('Esses horários serão usados para calcular os horários disponíveis para agendamento.'),
      ).toBeOnTheScreen()
      expect(screen.getByRole('header', { name: 'Adicionar horário semanal' })).toBeOnTheScreen()
      expect(screen.getByText('Funcionamento do estabelecimento: 08:00 às 20:00')).toBeOnTheScreen()
    })

    it('mostra o cabeçalho recebido antes do texto de apoio', async () => {
      await render(
        <EditorHorarios
          horarios={[]}
          textoVazio={VAZIO}
          aoAdicionar={jest.fn()}
          aoRemover={jest.fn()}
          cabecalho={<Text>Aviso do topo</Text>}
        />,
      )

      const textos = screen.getAllByText(/Aviso do topo|Esses horários/).map((texto) => String(texto.props.children))
      expect(textos[0]).toBe('Aviso do topo')
      expect(textos[1]).toMatch(/^Esses horários/)
    })

    it('repassa o puxar para atualizar à rolagem', async () => {
      const aoAtualizar = jest.fn()
      await render(
        <EditorHorarios
          horarios={[]}
          textoVazio={VAZIO}
          aoAdicionar={jest.fn()}
          aoRemover={jest.fn()}
          refreshControl={<RefreshControl refreshing={false} onRefresh={aoAtualizar} />}
        />,
      )

      await act(async () => {
        screen.getByTestId('editor-horarios').props.refreshControl.props.onRefresh()
      })

      expect(aoAtualizar).toHaveBeenCalledTimes(1)
    })

    it('esconde o funcionamento quando o estabelecimento não tem horário cadastrado', async () => {
      await renderizar({ funcionamento: null })

      expect(screen.queryByText(/Funcionamento do estabelecimento/)).not.toBeOnTheScreen()
    })

    it('mostra os sete dias pelas iniciais, anunciados pelo nome, com só um selecionado', async () => {
      await renderizar()

      const dias = screen.getAllByRole('radio')
      expect(dias.map((dia) => dia.props.accessibilityLabel)).toEqual([
        'Domingo',
        'Segunda-feira',
        'Terça-feira',
        'Quarta-feira',
        'Quinta-feira',
        'Sexta-feira',
        'Sábado',
      ])
      expect(dias.map((dia) => within(dia).getByText(/./).props.children)).toEqual(['D', 'S', 'T', 'Q', 'Q', 'S', 'S'])
      expect(dias.filter((dia) => dia.props.accessibilityState.checked)).toHaveLength(1)

      await escolher({ dia: 'Quarta-feira' })

      expect(screen.getByRole('radio', { name: 'Quarta-feira' })).toBeChecked()
      expect(screen.getByRole('radio', { name: 'Segunda-feira' })).not.toBeChecked()
    })

    it('abre com segunda-feira e o funcionamento do estabelecimento no início e no fim', async () => {
      await renderizar({ funcionamento: { horarioAbertura: '09:30:00', horarioFechamento: '19:00:00' } })

      expect(screen.getByRole('radio', { name: 'Segunda-feira' })).toBeChecked()
      expect(screen.getByLabelText('Início')).toHaveDisplayValue('09:30')
      expect(screen.getByLabelText('Fim')).toHaveDisplayValue('19:00')
    })

    it('abre com 08:00 e 20:00 sem funcionamento cadastrado', async () => {
      await renderizar({ funcionamento: null })

      expect(screen.getByLabelText('Início')).toHaveDisplayValue('08:00')
      expect(screen.getByLabelText('Fim')).toHaveDisplayValue('20:00')
    })
  })

  describe('adicionar', () => {
    it.each([
      ['10:00', '10:00'],
      ['10:00', '09:00'],
    ])('não envia com o fim (%s → %s) igual ou anterior ao início', async (inicio, fim) => {
      const { aoAdicionar } = await renderizar()

      await escolher({ inicio, fim })
      await adicionar()

      expect(screen.getByText('O horário final precisa ser posterior ao horário inicial.')).toBeOnTheScreen()
      expect(aoAdicionar).not.toHaveBeenCalled()
    })

    it('não envia horário fora do funcionamento', async () => {
      const { aoAdicionar } = await renderizar()

      await escolher({ inicio: '07:00', fim: '10:00' })
      await adicionar()

      expect(
        screen.getByText('O horário precisa estar dentro do funcionamento do estabelecimento (08:00 às 20:00).'),
      ).toBeOnTheScreen()
      expect(aoAdicionar).not.toHaveBeenCalled()
    })

    it('não confere o funcionamento quando ele não está cadastrado', async () => {
      const { aoAdicionar } = await renderizar({ funcionamento: null, horarios: [] })

      await escolher({ inicio: '06:00', fim: '07:00' })
      await adicionar()

      expect(aoAdicionar).toHaveBeenCalledWith({ diaSemana: 1, horaInicio: '06:00', horaFim: '07:00' })
    })

    it('não envia horário sobreposto a outro do mesmo dia, mas aceita em outro dia', async () => {
      const { aoAdicionar } = await renderizar()

      await escolher({ inicio: '11:00', fim: '14:00' })
      await adicionar()

      expect(
        screen.getByText('Este horário se sobrepõe a outro já cadastrado na segunda-feira (09:00 às 12:00).'),
      ).toBeOnTheScreen()
      expect(aoAdicionar).not.toHaveBeenCalled()

      await escolher({ dia: 'Terça-feira' })
      await adicionar()

      expect(aoAdicionar).toHaveBeenCalledWith({ diaSemana: 2, horaInicio: '11:00', horaFim: '14:00' })
    })

    it('mostra "Adicionando…" e não envia de novo enquanto o envio não termina', async () => {
      const envio = pendente()
      const { aoAdicionar } = await renderizar({ horarios: [], aoAdicionar: jest.fn(() => envio.promessa) })

      await adicionar()

      const botao = screen.getByRole('button', { name: 'Adicionando…' })
      expect(botao).toBeDisabled()
      await fireEvent.press(botao)
      expect(aoAdicionar).toHaveBeenCalledTimes(1)

      await act(async () => envio.concluir())
      expect(screen.getByRole('button', { name: 'Adicionar horário' })).toBeEnabled()
    })

    it('mantém a escolha e não mostra alerta depois de adicionar', async () => {
      const { aoAdicionar, trocarHorarios } = await renderizar({ horarios: [SEGUNDA_TARDE] })

      await escolher({ dia: 'Domingo', inicio: '14:00', fim: '18:00' })
      await adicionar()
      await trocarHorarios([SEGUNDA_TARDE, DOMINGO])

      expect(aoAdicionar).toHaveBeenCalledWith({ diaSemana: 0, horaInicio: '14:00', horaFim: '18:00' })
      expect(textosDaLista()).toEqual(['Domingo', '14:00 às 18:00', 'Segunda-feira', '13:00 às 18:00'])
      expect(screen.getByRole('radio', { name: 'Domingo' })).toBeChecked()
      expect(screen.getByLabelText('Início')).toHaveDisplayValue('14:00')
      expect(screen.getByLabelText('Fim')).toHaveDisplayValue('18:00')
      expect(screen.queryByTestId('alerta-horario')).not.toBeOnTheScreen()
    })

    it('mostra a mensagem da API quando ela recusa o horário e mantém a escolha', async () => {
      const recusa = await erroDaApi(400, { message: 'O estabelecimento não funciona na quarta-feira.' })
      await renderizar({ aoAdicionar: jest.fn().mockRejectedValue(recusa) })

      await escolher({ dia: 'Quarta-feira', inicio: '10:00', fim: '11:00' })
      await adicionar()

      expect(screen.getByText('O estabelecimento não funciona na quarta-feira.')).toBeOnTheScreen()
      expect(screen.getByRole('radio', { name: 'Quarta-feira' })).toBeChecked()
      expect(screen.getByLabelText('Início')).toHaveDisplayValue('10:00')
      expect(screen.getByLabelText('Fim')).toHaveDisplayValue('11:00')
    })

    it('mostra a mensagem padrão nas outras falhas e mantém a escolha', async () => {
      await renderizar({ aoAdicionar: jest.fn().mockRejectedValue(await erroDaApi(500)) })

      await escolher({ dia: 'Sexta-feira', inicio: '10:00', fim: '11:00' })
      await adicionar()

      expect(screen.getByText('Não foi possível adicionar o horário.')).toBeOnTheScreen()
      expect(screen.getByRole('radio', { name: 'Sexta-feira' })).toBeChecked()
      expect(screen.getByLabelText('Início')).toHaveDisplayValue('10:00')
    })
  })

  describe('alerta', () => {
    it('aparece dentro do cartão do formulário, antes do botão de adicionar', async () => {
      await renderizar()

      await escolher({ fim: '07:00' })
      await adicionar()

      const textos = within(screen.getByTestId('cartao-adicionar-horario'))
        .getAllByText(/./)
        .map((texto) => texto.props.children)
      expect(textos.indexOf('O horário final precisa ser posterior ao horário inicial.')).toBeGreaterThan(-1)
      expect(textos.indexOf('O horário final precisa ser posterior ao horário inicial.')).toBeLessThan(
        textos.indexOf('Adicionar horário'),
      )
    })

    it('rola até o alerta quando ele está fora da vista', async () => {
      await renderizar()
      const rolagem = screen.getByTestId('editor-horarios')
      await fireEvent(rolagem, 'layout', { nativeEvent: { layout: { y: 0, height: 500 } } })
      await fireEvent(rolagem, 'scroll', { nativeEvent: { contentOffset: { y: 600 } } })
      await fireEvent(screen.getByTestId('cartao-adicionar-horario'), 'layout', {
        nativeEvent: { layout: { y: 60, height: 400 } },
      })

      await escolher({ fim: '07:00' })
      await adicionar()
      await fireEvent(screen.getByTestId('alerta-horario'), 'layout', {
        nativeEvent: { layout: { y: 300, height: 48 } },
      })

      expect(scrollToMock).toHaveBeenCalledWith({ y: 344 })
    })

    it('não rola quando o alerta já está na vista', async () => {
      await renderizar()
      const rolagem = screen.getByTestId('editor-horarios')
      await fireEvent(rolagem, 'layout', { nativeEvent: { layout: { y: 0, height: 800 } } })
      await fireEvent(screen.getByTestId('cartao-adicionar-horario'), 'layout', {
        nativeEvent: { layout: { y: 60, height: 400 } },
      })

      await escolher({ fim: '07:00' })
      await adicionar()
      await fireEvent(screen.getByTestId('alerta-horario'), 'layout', {
        nativeEvent: { layout: { y: 300, height: 48 } },
      })

      expect(scrollToMock).not.toHaveBeenCalled()
    })

    it('some numa nova tentativa de adicionar', async () => {
      await renderizar({ horarios: [] })

      await escolher({ fim: '07:00' })
      await adicionar()
      await escolher({ fim: '12:00' })
      await adicionar()

      expect(screen.queryByTestId('alerta-horario')).not.toBeOnTheScreen()
    })

    it('some ao confirmar uma remoção', async () => {
      await renderizar()

      await escolher({ fim: '07:00' })
      await adicionar()
      await fireEvent.press(screen.getByRole('button', { name: /^Remover horário de/ }))
      await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

      expect(screen.queryByText('O horário final precisa ser posterior ao horário inicial.')).not.toBeOnTheScreen()
    })
  })

  describe('lista', () => {
    it('ordena por dia, com o domingo primeiro, e pelo início dentro do dia', async () => {
      await renderizar({ horarios: [SEGUNDA_TARDE, DOMINGO, SEGUNDA_MANHA] })

      expect(screen.getByRole('header', { name: 'Horários cadastrados' })).toBeOnTheScreen()
      expect(textosDaLista()).toEqual([
        'Domingo',
        '14:00 às 18:00',
        'Segunda-feira',
        '09:00 às 12:00',
        'Segunda-feira',
        '13:00 às 18:00',
      ])
    })

    it('mostra o aviso recebido quando não há horários', async () => {
      await renderizar({ horarios: [] })

      expect(screen.getByText(VAZIO)).toBeOnTheScreen()
      expect(screen.queryByTestId('lista-horarios')).not.toBeOnTheScreen()
    })

    it('anuncia a lixeira de cada horário com o dia e a faixa', async () => {
      await renderizar({ horarios: [SEGUNDA_MANHA, DOMINGO] })

      expect(itens().map((item) => item.props.accessibilityLabel)).toEqual([
        'Remover horário de domingo, das 14:00 às 18:00',
        'Remover horário de segunda-feira, das 09:00 às 12:00',
      ])
    })
  })

  describe('remover', () => {
    const abrirRemocao = () =>
      fireEvent.press(screen.getByRole('button', { name: 'Remover horário de segunda-feira, das 09:00 às 12:00' }))

    it('abre o painel com o título, o texto, os detalhes e os botões empilhados', async () => {
      await renderizar()

      await abrirRemocao()

      expect(screen.getByRole('header', { name: 'Remover horário?' })).toBeOnTheScreen()
      expect(screen.getByText('Deseja remover o horário na segunda-feira, das 09:00 às 12:00?')).toBeOnTheScreen()
      expect(screen.getAllByText('Dia da semana')).toHaveLength(2)
      expect(screen.getAllByText('Segunda-feira')).toHaveLength(2)
      expect(screen.getByText('Horário')).toBeOnTheScreen()
      expect(screen.getAllByText('09:00 às 12:00')).toHaveLength(2)
      const botoes = screen.getAllByRole('button').map((botao) => botao.props.accessibilityLabel ?? botao)
      const remover = screen.getByRole('button', { name: 'Remover' })
      const cancelar = screen.getByRole('button', { name: 'Cancelar' })
      expect(botoes.indexOf(remover)).toBeLessThan(botoes.indexOf(cancelar))
    })

    it('fecha sem remover por "Cancelar" e pelo fundo', async () => {
      const { aoRemover } = await renderizar()

      await abrirRemocao()
      await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))
      expect(screen.queryByText('Remover horário?')).not.toBeOnTheScreen()

      await abrirRemocao()
      await fireEvent.press(screen.getByRole('button', { name: 'Fechar painel' }))
      expect(screen.queryByText('Remover horário?')).not.toBeOnTheScreen()

      expect(aoRemover).not.toHaveBeenCalled()
    })

    it('bloqueia o painel com "Removendo…" enquanto a remoção não termina', async () => {
      const remocao = pendente()
      await renderizar({ aoRemover: jest.fn(() => remocao.promessa) })

      await abrirRemocao()
      await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

      expect(screen.getByRole('button', { name: 'Removendo…' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Fechar painel' })).toBeDisabled()

      await act(async () => remocao.concluir())
    })

    it('fecha o painel e pede a remoção do horário escolhido, sem mostrar alerta', async () => {
      const { aoRemover, trocarHorarios } = await renderizar({ horarios: [SEGUNDA_MANHA, SEGUNDA_TARDE] })

      await abrirRemocao()
      await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))
      await trocarHorarios([SEGUNDA_TARDE])

      expect(aoRemover).toHaveBeenCalledWith('d-1')
      expect(screen.queryByText('Remover horário?')).not.toBeOnTheScreen()
      expect(textosDaLista()).toEqual(['Segunda-feira', '13:00 às 18:00'])
      expect(screen.queryByTestId('alerta-horario')).not.toBeOnTheScreen()
    })

    it('fecha o painel e mostra a mensagem da API quando a remoção falha', async () => {
      const erro = await erroDaApi(404, { message: 'Disponibilidade não encontrada' })
      await renderizar({ aoRemover: jest.fn().mockRejectedValue(erro) })

      await abrirRemocao()
      await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

      expect(screen.queryByText('Remover horário?')).not.toBeOnTheScreen()
      expect(within(screen.getByTestId('alerta-horario')).getByText('Disponibilidade não encontrada')).toBeOnTheScreen()
      expect(textosDaLista()).toEqual(['Segunda-feira', '09:00 às 12:00'])
    })

    it('mostra a mensagem padrão quando a remoção falha sem mensagem da API', async () => {
      await renderizar({ aoRemover: jest.fn().mockRejectedValue(await erroDaApi(500)) })

      await abrirRemocao()
      await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

      expect(screen.getByText('Não foi possível remover o horário.')).toBeOnTheScreen()
    })
  })
})
