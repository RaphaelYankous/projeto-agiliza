import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { router } from 'expo-router'
import { listarServicos, type Servico } from '@/services/estabelecimentoService'
import { PremioRepetidoError, atualizarPremio, criarPremio } from '@/services/premiosService'
import { FormularioPremio } from './FormularioPremio'

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default)

jest.mock('@/services/estabelecimentoService', () => ({
  listarServicos: jest.fn(),
}))

jest.mock('@/services/premiosService', () => {
  const real = jest.requireActual('@/services/premiosService')
  return { ...real, criarPremio: jest.fn(), atualizarPremio: jest.fn() }
})

const listarServicosMock = jest.mocked(listarServicos)
const criarPremioMock = jest.mocked(criarPremio)
const atualizarPremioMock = jest.mocked(atualizarPremio)

const SERVICOS: Servico[] = [
  { id: 'srv-1', nome: 'Corte Clássico', preco: 4500 },
  { id: 'srv-2', nome: 'Barba completa', preco: 3500 },
  { id: 'srv-3', nome: 'Corte + barba', preco: 7000 },
]
const PREMIO = { id: 'p-1', servicoId: 'srv-2', desconto: 50, pontos: 200 }
const ERRO_CARGA = 'Não foi possível carregar os serviços agora. Tente novamente em instantes.'
const ERRO_SALVAR = 'Não foi possível salvar o prêmio agora. Tente novamente em instantes.'

async function abrir(premio?: typeof PREMIO) {
  await render(<FormularioPremio estabelecimentoId="est-1" premio={premio} />)
  await screen.findByText('Serviço')
}

async function preencher({ servico = /Corte Clássico/, desconto = '20', pontos = '150' } = {}) {
  await fireEvent.press(screen.getByRole('radio', { name: servico }))
  await fireEvent.changeText(screen.getByLabelText('Desconto (%)'), desconto)
  await fireEvent.changeText(screen.getByLabelText('Pontos para resgate'), pontos)
}

async function salvar(nome = 'Salvar prêmio') {
  await fireEvent.press(screen.getByRole('button', { name: nome }))
}

describe('FormularioPremio', () => {
  let dismissTo: jest.SpyInstance

  beforeEach(() => {
    listarServicosMock.mockReset()
    listarServicosMock.mockResolvedValue(SERVICOS)
    criarPremioMock.mockReset()
    criarPremioMock.mockResolvedValue()
    atualizarPremioMock.mockReset()
    atualizarPremioMock.mockResolvedValue()
    dismissTo = jest.spyOn(router, 'dismissTo').mockImplementation(() => {})
  })

  afterEach(() => {
    dismissTo.mockRestore()
  })

  it('mostra só o indicador enquanto os serviços carregam', async () => {
    listarServicosMock.mockReturnValue(new Promise(() => {}))

    await render(<FormularioPremio estabelecimentoId="est-1" />)

    expect(screen.getByLabelText('Carregando serviços')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Salvar prêmio' })).not.toBeOnTheScreen()
  })

  it('mostra o alerta e desabilita o salvar quando os serviços não carregam', async () => {
    listarServicosMock.mockRejectedValue(new Error('falhou'))

    await render(<FormularioPremio estabelecimentoId="est-1" />)

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.getByRole('button', { name: 'Salvar prêmio' })).toBeDisabled()
  })

  it('mostra todos os serviços do estabelecimento com o preço, sem nenhum marcado', async () => {
    await abrir()

    expect(listarServicosMock).toHaveBeenCalledWith('est-1')
    expect(screen.getAllByRole('radio')).toHaveLength(3)
    expect(screen.getByRole('radio', { name: /^Corte Clássico R\$\s45,00$/ })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: /^Barba completa R\$\s35,00$/ })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: /^Corte \+ barba R\$\s70,00$/ })).not.toBeChecked()
  })

  it('mostra Salvar prêmio fixo na base, fora da rolagem', async () => {
    await abrir()

    const rodape = screen.getByTestId('rodape-formulario')
    expect(rodape).toContainElement(screen.getByRole('button', { name: 'Salvar prêmio' }))
  })

  it('abre os campos de desconto e pontos no teclado numérico e aceita só dígitos', async () => {
    await abrir()

    const desconto = screen.getByLabelText('Desconto (%)')
    const pontos = screen.getByLabelText('Pontos para resgate')
    expect(desconto).toHaveProp('keyboardType', 'number-pad')
    expect(pontos).toHaveProp('keyboardType', 'number-pad')
    expect(screen.getByText('%')).toBeOnTheScreen()
    expect(screen.getByText('pts')).toBeOnTheScreen()

    await fireEvent.changeText(desconto, '2a0')
    await fireEvent.changeText(pontos, '1.5-0')

    expect(screen.getByLabelText('Desconto (%)')).toHaveDisplayValue('20')
    expect(screen.getByLabelText('Pontos para resgate')).toHaveDisplayValue('150')
  })

  it('pede um serviço e não envia', async () => {
    await abrir()
    await fireEvent.changeText(screen.getByLabelText('Desconto (%)'), '20')
    await fireEvent.changeText(screen.getByLabelText('Pontos para resgate'), '150')

    await salvar()

    expect(screen.getByText('Escolha um serviço.')).toBeOnTheScreen()
    expect(criarPremioMock).not.toHaveBeenCalled()
  })

  it.each(['', '0', '101'])('recusa o desconto "%s" e não envia', async (desconto) => {
    await abrir()
    await preencher({ desconto })

    await salvar()

    expect(screen.getByText('Informe um desconto de 1 a 100%.')).toBeOnTheScreen()
    expect(criarPremioMock).not.toHaveBeenCalled()
  })

  it.each(['', '0'])('recusa os pontos "%s" e não envia', async (pontos) => {
    await abrir()
    await preencher({ pontos })

    await salvar()

    expect(screen.getByText('Informe pelo menos 1 ponto.')).toBeOnTheScreen()
    expect(criarPremioMock).not.toHaveBeenCalled()
  })

  it('mostra todos os erros de uma vez com o formulário vazio', async () => {
    await abrir()

    await salvar()

    expect(screen.getByText('Escolha um serviço.')).toBeOnTheScreen()
    expect(screen.getByText('Informe um desconto de 1 a 100%.')).toBeOnTheScreen()
    expect(screen.getByText('Informe pelo menos 1 ponto.')).toBeOnTheScreen()
  })

  it('tira o erro do campo quando ele é alterado', async () => {
    await abrir()
    await salvar()

    await fireEvent.press(screen.getByRole('radio', { name: /Corte Clássico/ }))

    expect(screen.queryByText('Escolha um serviço.')).not.toBeOnTheScreen()
    expect(screen.getByText('Informe um desconto de 1 a 100%.')).toBeOnTheScreen()
  })

  it('cria o prêmio e volta para a lista com o aviso de cadastrado', async () => {
    await abrir()
    await preencher()

    await salvar()

    expect(criarPremioMock).toHaveBeenCalledWith({ servicoId: 'srv-1', desconto: 20, pontosNecessarios: 150 })
    expect(dismissTo).toHaveBeenCalledWith({ pathname: '/gestor/fidelidade', params: { salvo: 'criado' } })
  })

  it('desabilita o botão e mostra que está carregando durante o envio', async () => {
    criarPremioMock.mockReturnValue(new Promise(() => {}))
    await abrir()
    await preencher()

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Salvar prêmio' }))
    })

    const botao = screen.getByRole('button', { name: 'Salvando…' })
    expect(botao).toBeDisabled()
    expect(botao).toBeBusy()
  })

  it('mostra o prêmio repetido embaixo do desconto sem perder o que foi digitado', async () => {
    criarPremioMock.mockRejectedValue(new PremioRepetidoError())
    await abrir()
    await preencher()

    await salvar()

    expect(await screen.findByText('Já existe um prêmio com este desconto para este serviço.')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: /Corte Clássico/ })).toBeChecked()
    expect(screen.getByLabelText('Desconto (%)')).toHaveDisplayValue('20')
    expect(screen.getByLabelText('Pontos para resgate')).toHaveDisplayValue('150')
    expect(dismissTo).not.toHaveBeenCalled()
  })

  it('mostra o alerta genérico no topo em outros erros, sem perder o que foi digitado', async () => {
    criarPremioMock.mockRejectedValue(new Error('falhou'))
    await abrir()
    await preencher()

    await salvar()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_SALVAR)
    expect(screen.getByLabelText('Desconto (%)')).toHaveDisplayValue('20')
    expect(screen.getByLabelText('Pontos para resgate')).toHaveDisplayValue('150')
    expect(screen.getByRole('button', { name: 'Salvar prêmio' })).toBeEnabled()
    expect(dismissTo).not.toHaveBeenCalled()
  })

  it('tira o alerta genérico numa nova tentativa', async () => {
    criarPremioMock.mockRejectedValueOnce(new Error('falhou'))
    criarPremioMock.mockReturnValueOnce(new Promise(() => {}))
    await abrir()
    await preencher()
    await salvar()
    await screen.findByRole('alert')

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Salvar prêmio' }))
    })

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('abre a edição com os dados do prêmio e Salvar alterações', async () => {
    await abrir(PREMIO)

    expect(screen.getByRole('radio', { name: /Barba completa/ })).toBeChecked()
    expect(screen.getByLabelText('Desconto (%)')).toHaveDisplayValue('50')
    expect(screen.getByLabelText('Pontos para resgate')).toHaveDisplayValue('200')
    expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeOnTheScreen()
  })

  it('atualiza o prêmio com outro serviço e volta para a lista com o aviso de atualizado', async () => {
    await abrir(PREMIO)

    await fireEvent.press(screen.getByRole('radio', { name: /Corte \+ barba/ }))
    await salvar('Salvar alterações')

    expect(atualizarPremioMock).toHaveBeenCalledWith('p-1', {
      servicoId: 'srv-3',
      desconto: 50,
      pontosNecessarios: 200,
    })
    expect(criarPremioMock).not.toHaveBeenCalled()
    expect(dismissTo).toHaveBeenCalledWith({ pathname: '/gestor/fidelidade', params: { salvo: 'editado' } })
  })
})
