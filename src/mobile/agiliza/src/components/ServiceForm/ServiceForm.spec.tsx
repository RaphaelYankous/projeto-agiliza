import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { ServicoError, type ServicoDaLista } from '@/services/servicosService'
import { ServiceForm } from './ServiceForm'

const NOVO: ServicoDaLista | null = null

const EXISTENTE: ServicoDaLista = {
  id: 'serv-1',
  nome: 'Corte e barba',
  preco: 7000,
  descricao: 'Corte completo + barba alinhada.',
  duracao: 50,
  pontoFidelidade: 10,
  quantidadePremios: 2,
}

const VALIDOS: Record<string, string> = {
  Nome: 'Corte na régua',
  'Preço (R$)': '4550',
  'Duração (minutos)': '40',
  Descrição: 'Corte com máquina.',
  'Pontos de fidelidade': '8',
}

let aoSalvar: jest.Mock
let aoFechar: jest.Mock

async function abrir(servico: ServicoDaLista | null = NOVO) {
  await render(<ServiceForm servico={servico} aoFechar={aoFechar} aoSalvar={aoSalvar} />)
}

async function preencher(valores: Record<string, string> = VALIDOS) {
  for (const [rotulo, valor] of Object.entries(valores)) {
    await fireEvent.changeText(screen.getByLabelText(rotulo), valor)
  }
}

async function enviar() {
  await fireEvent.press(screen.getByRole('button', { name: /Cadastrar serviço|Salvar alterações/ }))
}

describe('ServiceForm', () => {
  beforeEach(() => {
    aoSalvar = jest.fn().mockResolvedValue(undefined)
    aoFechar = jest.fn()
  })

  it('abre como Novo serviço com os campos vazios e pontos em zero', async () => {
    await abrir()

    expect(screen.getByText('Novo serviço')).toBeOnTheScreen()
    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('')
    expect(screen.getByLabelText('Preço (R$)')).toHaveDisplayValue('')
    expect(screen.getByLabelText('Duração (minutos)')).toHaveDisplayValue('')
    expect(screen.getByLabelText('Descrição')).toHaveDisplayValue('')
    expect(screen.getByLabelText('Pontos de fidelidade')).toHaveDisplayValue('0')
    expect(screen.getByRole('button', { name: 'Cadastrar serviço' })).toBeOnTheScreen()
  })

  it('abre como Editar serviço com os valores preenchidos e o preço em centavos formatado', async () => {
    await abrir(EXISTENTE)

    expect(screen.getByText('Editar serviço')).toBeOnTheScreen()
    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Corte e barba')
    expect(screen.getByLabelText('Preço (R$)')).toHaveDisplayValue('70,00')
    expect(screen.getByLabelText('Duração (minutos)')).toHaveDisplayValue('50')
    expect(screen.getByLabelText('Descrição')).toHaveDisplayValue('Corte completo + barba alinhada.')
    expect(screen.getByLabelText('Pontos de fidelidade')).toHaveDisplayValue('10')
    expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeOnTheScreen()
  })

  it('formata o preço como moeda enquanto o usuário digita', async () => {
    await abrir()

    await fireEvent.changeText(screen.getByLabelText('Preço (R$)'), '4')

    expect(screen.getByLabelText('Preço (R$)')).toHaveDisplayValue('0,04')

    await fireEvent.changeText(screen.getByLabelText('Preço (R$)'), '4550')

    expect(screen.getByLabelText('Preço (R$)')).toHaveDisplayValue('45,50')
  })

  it('mantém só dígitos na duração e nos pontos de fidelidade', async () => {
    await abrir()

    await fireEvent.changeText(screen.getByLabelText('Duração (minutos)'), '40 minutos')
    await fireEvent.changeText(screen.getByLabelText('Pontos de fidelidade'), '12 pts')

    expect(screen.getByLabelText('Duração (minutos)')).toHaveDisplayValue('40')
    expect(screen.getByLabelText('Pontos de fidelidade')).toHaveDisplayValue('12')
  })

  it('mostra o erro de cada campo obrigatório sem chamar aoSalvar', async () => {
    await abrir()

    await enviar()

    expect(await screen.findAllByText('Campo obrigatório.')).toHaveLength(4)
    expect(aoSalvar).not.toHaveBeenCalled()
  })

  it('avisa que o preço deve ser maior que zero', async () => {
    await abrir()

    await preencher({ ...VALIDOS, 'Preço (R$)': '0' })
    await enviar()

    expect(await screen.findByText('Informe um preço maior que zero.')).toBeOnTheScreen()
    expect(aoSalvar).not.toHaveBeenCalled()
  })

  it('avisa que a duração deve ser maior que zero', async () => {
    await abrir()

    await preencher({ ...VALIDOS, 'Duração (minutos)': '0' })
    await enviar()

    expect(await screen.findByText('Informe a duração em minutos.')).toBeOnTheScreen()
    expect(aoSalvar).not.toHaveBeenCalled()
  })

  it('limpa o erro do campo quando o usuário digita nele de novo', async () => {
    await abrir()

    await enviar()
    expect(await screen.findAllByText('Campo obrigatório.')).toHaveLength(4)
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Barba')

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(3)
  })

  it('envia o preço em centavos e os números convertidos para aoSalvar', async () => {
    await abrir()

    await preencher()
    await enviar()

    expect(aoSalvar).toHaveBeenCalledWith({
      nome: 'Corte na régua',
      preco: 4550,
      descricao: 'Corte com máquina.',
      duracao: 40,
      pontoFidelidade: 8,
    })
  })

  it('envia os campos preenchidos na edição', async () => {
    await abrir(EXISTENTE)
    const nome = screen.getByLabelText('Nome')
    await fireEvent.changeText(nome, 'Corte e barba premium')

    await enviar()

    expect(aoSalvar).toHaveBeenCalledWith({
      nome: 'Corte e barba premium',
      preco: 7000,
      descricao: 'Corte completo + barba alinhada.',
      duracao: 50,
      pontoFidelidade: 10,
    })
  })

  it('fica enviando e desabilita os botões enquanto aoSalvar não termina', async () => {
    aoSalvar.mockReturnValue(new Promise(() => {}))
    await abrir()

    await preencher()
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Cadastrar serviço' }))
    })

    const enviando = screen.getByRole('button', { name: 'Cadastrando…' })
    expect(enviando).toBeBusy()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  })

  it('mostra o erro da API no alerta e mantém o formulário aberto', async () => {
    aoSalvar.mockRejectedValue(new ServicoError('Você não tem permissão para cadastrar serviços neste estabelecimento.'))
    await abrir()

    await preencher()
    await enviar()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Você não tem permissão para cadastrar serviços neste estabelecimento.',
    )
    expect(screen.getByRole('button', { name: 'Cadastrar serviço' })).toBeEnabled()
    expect(aoFechar).not.toHaveBeenCalled()
  })

  it('mostra o erro inesperado quando a falha não vem do serviço', async () => {
    aoSalvar.mockRejectedValue(new Error('falhou'))
    await abrir()

    await preencher()
    await enviar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Ocorreu um erro inesperado. Tente novamente.')
  })

  it('fecha ao tocar Cancelar', async () => {
    await abrir()

    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))

    expect(aoFechar).toHaveBeenCalledTimes(1)
  })

  it('desabilita Cancelar enquanto envia', async () => {
    aoSalvar.mockReturnValue(new Promise(() => {}))
    await abrir()

    await preencher()
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Cadastrar serviço' }))
    })

    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))

    expect(aoFechar).not.toHaveBeenCalled()
  })
})
