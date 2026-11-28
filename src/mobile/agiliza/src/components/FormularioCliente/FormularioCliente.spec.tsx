import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { ScrollView } from 'react-native'
import { escolherFoto } from '@/services/fotoAparelho'
import { ClienteError } from '@/services/perfilClienteService'
import { FormularioCliente, type ValoresIniciaisCliente } from './FormularioCliente'

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default)
jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/services/fotoAparelho', () => ({ escolherFoto: jest.fn() }))

const escolherFotoMock = jest.mocked(escolherFoto)
const rolarMock = (ScrollView as unknown as { prototype: { scrollTo: jest.Mock } }).prototype.scrollTo

const CLIENTE: ValoresIniciaisCliente = {
  nome: 'Camila',
  sobrenome: 'Ferreira',
  email: 'camila@email.com',
  cpf: '52998224725',
  telefone: '31988881001',
}
const FOTO_ATUAL = 'data:image/jpeg;base64,AAA'

let aoEnviar: jest.Mock

async function abrir(fotoAtual: string | null = null) {
  await render(<FormularioCliente valoresIniciais={CLIENTE} fotoAtual={fotoAtual} aoEnviar={aoEnviar} />)
}

async function preencher(valores: Record<string, string>) {
  for (const [rotulo, valor] of Object.entries(valores)) {
    await fireEvent.changeText(screen.getByLabelText(rotulo), valor)
  }
}

async function salvar() {
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))
}

async function posicionarCampo(rotulo: string, y: number) {
  const blocoDoCampo = screen.getByLabelText(rotulo).parent!.parent!.parent!
  await fireEvent(blocoDoCampo, 'layout', { nativeEvent: { layout: { x: 0, y, width: 300, height: 70 } } })
}

async function escolherDaGaleria(botao: string) {
  escolherFotoMock.mockResolvedValueOnce({ tipo: 'foto', foto: { uri: 'file:///nova.jpg' } })
  await fireEvent.press(screen.getByRole('button', { name: botao }))
  await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))
}

describe('FormularioCliente', () => {
  beforeEach(() => {
    escolherFotoMock.mockReset()
    rolarMock.mockClear()
    aoEnviar = jest.fn().mockResolvedValue(undefined)
  })

  it('vem preenchido com os dados do cliente, com máscara no CPF e no telefone', async () => {
    await abrir()

    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Camila')
    expect(screen.getByLabelText('Sobrenome')).toHaveDisplayValue('Ferreira')
    expect(screen.getByLabelText('E-mail')).toHaveDisplayValue('camila@email.com')
    expect(screen.getByLabelText('CPF')).toHaveDisplayValue('529.982.247-25')
    expect(screen.getByLabelText('Telefone')).toHaveDisplayValue('(31) 98888-1001')
  })

  it('deixa o CPF só para leitura', async () => {
    await abrir()

    expect(screen.getByLabelText('CPF')).toBeDisabled()
  })

  it('abre o teclado de e-mail e o numérico no telefone, com máscara', async () => {
    await abrir()

    expect(screen.getByLabelText('E-mail')).toHaveProp('keyboardType', 'email-address')
    expect(screen.getByLabelText('Telefone')).toHaveProp('keyboardType', 'number-pad')

    await preencher({ Telefone: '3133334444' })

    expect(screen.getByLabelText('Telefone')).toHaveDisplayValue('(31) 3333-4444')
  })

  it('mostra as iniciais sem foto e o botão de escolher foto', async () => {
    await abrir()

    expect(screen.getByText('CF')).toBeOnTheScreen()
    expect(screen.getByText('Foto de perfil')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Escolher foto' })).toBeOnTheScreen()
  })

  it('mostra a foto atual com o botão de trocar, sem opção de remover', async () => {
    await abrir(FOTO_ATUAL)

    expect(screen.getByRole('image', { name: 'Foto atual' })).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Trocar foto' }))

    expect(screen.getByRole('button', { name: 'Escolher da galeria' })).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Remover foto' })).not.toBeOnTheScreen()
  })

  it('mostra "Salvar alterações" fixo na base, fora da rolagem', async () => {
    await abrir()

    expect(screen.getByTestId('rodape-formulario')).toContainElement(
      screen.getByRole('button', { name: 'Salvar alterações' }),
    )
  })

  it('pede os campos obrigatórios e não envia', async () => {
    await abrir()
    await preencher({ Nome: ' ', Sobrenome: '', 'E-mail': '', Telefone: '' })

    await salvar()

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(4)
    expect(aoEnviar).not.toHaveBeenCalled()
  })

  it.each([
    ['E-mail', 'camila@', 'Informe um e-mail válido.'],
    ['Telefone', '3198888', 'Informe um telefone completo com DDD.'],
  ])('recusa o campo %s com "%s" e não envia', async (rotulo, valor, mensagem) => {
    await abrir()
    await preencher({ [rotulo]: valor })

    await salvar()

    expect(screen.getByText(mensagem)).toBeOnTheScreen()
    expect(aoEnviar).not.toHaveBeenCalled()
  })

  it('rola até o primeiro campo com erro quando o envio é barrado', async () => {
    await abrir()
    await posicionarCampo('E-mail', 260)
    await preencher({ 'E-mail': 'camila@' })

    await salvar()

    expect(rolarMock).toHaveBeenCalledWith({ y: 260 })
  })

  it('tira o erro do campo quando ele é alterado', async () => {
    await abrir()
    await preencher({ Nome: '', Sobrenome: '' })
    await salvar()

    await preencher({ Nome: 'Camila' })

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(1)
  })

  it('envia os valores alterados, sem CPF e sem foto quando ela não mudou', async () => {
    await abrir(FOTO_ATUAL)
    await preencher({ 'E-mail': 'camila.nova@email.com' })

    await salvar()

    expect(aoEnviar).toHaveBeenCalledWith({
      nome: 'Camila',
      sobrenome: 'Ferreira',
      email: 'camila.nova@email.com',
      telefone: '(31) 98888-1001',
      foto: undefined,
    })
  })

  it('envia a foto nova escolhida', async () => {
    await abrir(FOTO_ATUAL)
    await escolherDaGaleria('Trocar foto')

    await salvar()

    expect(aoEnviar).toHaveBeenCalledWith(expect.objectContaining({ foto: { uri: 'file:///nova.jpg' } }))
  })

  it('desabilita o botão e os campos e mostra que está salvando durante o envio', async () => {
    aoEnviar.mockReturnValue(new Promise(() => {}))
    await abrir()

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))
    })

    const botao = screen.getByRole('button', { name: 'Salvando…' })
    expect(botao).toBeDisabled()
    expect(botao).toBeBusy()
    expect(screen.getByLabelText('Nome')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Escolher foto' })).toBeDisabled()
  })

  it('não envia duas vezes com toques repetidos', async () => {
    aoEnviar.mockReturnValue(new Promise(() => {}))
    await abrir()

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))
    })
    await fireEvent.press(screen.getByRole('button', { name: 'Salvando…' }))

    expect(aoEnviar).toHaveBeenCalledTimes(1)
  })

  it('mostra o e-mail já usado embaixo do campo, sem perder o que foi digitado', async () => {
    aoEnviar.mockRejectedValue(new ClienteError('Este e-mail já está em uso por outro usuário.', 'email'))
    await abrir()
    await posicionarCampo('E-mail', 340)
    await preencher({ Nome: 'Camila Maria', 'E-mail': 'outra@email.com' })

    await salvar()

    expect(await screen.findByText('Este e-mail já está em uso por outro usuário.')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    expect(rolarMock).toHaveBeenCalledWith({ y: 340 })
    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Camila Maria')
    expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeEnabled()
  })

  it('mostra a recusa da foto embaixo dela e tira a foto escolhida, mantendo os campos', async () => {
    aoEnviar.mockRejectedValue(new ClienteError('A foto deve ter no máximo 2 MB.', 'foto'))
    await abrir()
    await escolherDaGaleria('Escolher foto')
    await preencher({ Nome: 'Camila Maria' })

    await salvar()

    expect(await screen.findByText('A foto deve ter no máximo 2 MB.')).toBeOnTheScreen()
    expect(screen.queryByRole('image', { name: 'Prévia da sua foto' })).not.toBeOnTheScreen()
    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Camila Maria')
  })

  it('mostra os demais erros no alerta do topo, sem perder o que foi digitado', async () => {
    aoEnviar.mockRejectedValue(new ClienteError('Você só pode acessar e alterar os seus próprios dados.'))
    await abrir()
    await preencher({ Sobrenome: 'Ferreira Lima' })

    await salvar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Você só pode acessar e alterar os seus próprios dados.')
    expect(rolarMock).toHaveBeenCalledWith({ y: 0 })
    expect(screen.getByLabelText('Sobrenome')).toHaveDisplayValue('Ferreira Lima')
  })

  it('mostra a mensagem genérica no alerta para um erro inesperado e tira o alerta numa nova tentativa', async () => {
    aoEnviar.mockRejectedValueOnce(new Error('falhou')).mockReturnValueOnce(new Promise(() => {}))
    await abrir()
    await salvar()
    expect(await screen.findByRole('alert')).toHaveTextContent('Ocorreu um erro inesperado. Tente novamente.')

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))
    })

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })
})
