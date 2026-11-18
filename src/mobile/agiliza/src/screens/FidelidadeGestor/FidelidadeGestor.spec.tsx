import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library'
import { Text } from 'react-native'
import { LayoutTabs } from '@/navigation/LayoutTabs'
import type { Aba } from '@/navigation/tabs'
import {
  buscarMeuEstabelecimento,
  listarServicos,
  type MeuEstabelecimento,
  type Servico,
} from '@/services/estabelecimentoService'
import { listarPremios, type Premio } from '@/services/premiosService'
import { FidelidadeGestor } from './FidelidadeGestor'

jest.mock('@/services/estabelecimentoService', () => ({
  buscarMeuEstabelecimento: jest.fn(),
  listarServicos: jest.fn(),
}))

jest.mock('@/services/premiosService', () => ({
  listarPremios: jest.fn(),
}))

const buscarEstabelecimentoMock = jest.mocked(buscarMeuEstabelecimento)
const listarServicosMock = jest.mocked(listarServicos)
const listarPremiosMock = jest.mocked(listarPremios)

const ERRO_CARGA = 'Não foi possível carregar os prêmios agora. Tente novamente em instantes.'
const AVISO_FIDELIDADE =
  'Fidelidade desligada. Os clientes não veem estes prêmios. Ligue o programa nos dados do estabelecimento.'
const AVISO_SEM_SERVICOS =
  'Cadastre um serviço antes de criar um prêmio. Cada prêmio é um desconto num serviço do estabelecimento.'

const ESTABELECIMENTO: MeuEstabelecimento = { id: 'est-1', fidelidade: true }
const SERVICOS: Servico[] = [{ id: 'srv-1', nome: 'Corte Clássico', preco: 4500 }]
const PREMIOS: Premio[] = [
  { id: 'p-1', desconto: 30, pontosNecessarios: 150, servico: { id: 'srv-1', nome: 'Corte Clássico' } },
  { id: 'p-2', desconto: 50, pontosNecessarios: 200, servico: { id: 'srv-2', nome: 'Barba completa' } },
]

const ABAS: Aba[] = [
  { rota: 'fidelidade', rotulo: 'Fidelidade', icone: 'presente', habilitada: true },
  { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
]

function responder({
  estabelecimento = ESTABELECIMENTO as MeuEstabelecimento | null,
  servicos = SERVICOS,
  premios = PREMIOS,
} = {}) {
  buscarEstabelecimentoMock.mockResolvedValue(estabelecimento)
  listarServicosMock.mockResolvedValue(servicos)
  listarPremiosMock.mockResolvedValue(premios)
}

function falhar() {
  buscarEstabelecimentoMock.mockRejectedValue(new Error('falhou'))
}

async function abrir() {
  await renderRouter(
    {
      '_layout': () => <LayoutTabs abas={ABAS} />,
      fidelidade: FidelidadeGestor,
      perfil: () => <Text>Tela do perfil</Text>,
    },
    { initialUrl: '/fidelidade' },
  )
}

async function abrirCarregado() {
  await abrir()
  await screen.findByRole('button', { name: 'Novo prêmio' })
}

function aba(rotulo: string) {
  return screen.getByLabelText(new RegExp(`^${rotulo}, tab, `))
}

async function puxarParaAtualizar() {
  const lista = screen.getByTestId('lista-premios')
  await act(async () => {
    lista.props.refreshControl.props.onRefresh()
  })
}

async function trocarDeAbaEVoltar() {
  await fireEvent.press(aba('Perfil'))
  await screen.findByText('Tela do perfil')
  await fireEvent.press(aba('Fidelidade'))
}

function textosDoCabecalho() {
  return screen
    .getAllByText(/Fidelidade desligada|Cadastre um serviço|Novo prêmio|de desconto/)
    .map((elemento) => String(elemento.props.children).slice(0, 20))
}

describe('FidelidadeGestor', () => {
  beforeEach(() => {
    buscarEstabelecimentoMock.mockReset()
    listarServicosMock.mockReset()
    listarPremiosMock.mockReset()
  })

  it('mostra só o indicador de carregamento enquanto a primeira carga não termina', async () => {
    buscarEstabelecimentoMock.mockReturnValue(new Promise(() => {}))

    await abrir()

    expect(screen.getByLabelText('Carregando prêmios')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Novo prêmio' })).not.toBeOnTheScreen()
    expect(screen.queryByRole('summary')).not.toBeOnTheScreen()
    expect(screen.queryByText('Nenhum prêmio cadastrado.')).not.toBeOnTheScreen()
  })

  it('mostra os prêmios na ordem da API, com desconto, serviço, pontos e os botões de editar e excluir', async () => {
    responder({ premios: [PREMIOS[1], PREMIOS[0]] })

    await abrirCarregado()

    const descontos = screen.getAllByText(/% de desconto$/).map((elemento) => elemento.props.children)
    expect(descontos).toEqual(['50% de desconto', '30% de desconto'])
    expect(screen.getByText('Barba completa')).toBeOnTheScreen()
    expect(screen.getByText('200 pts')).toBeOnTheScreen()
    expect(screen.getByText('150 pts')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Editar prêmio 30% de desconto, Corte Clássico' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Excluir prêmio 30% de desconto, Corte Clássico' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Editar prêmio 50% de desconto, Barba completa' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Excluir prêmio 50% de desconto, Barba completa' })).toBeOnTheScreen()
  })

  it('busca os serviços do estabelecimento do gestor', async () => {
    responder()

    await abrirCarregado()

    expect(listarServicosMock).toHaveBeenCalledWith('est-1')
  })

  it('mostra Novo prêmio antes do primeiro prêmio', async () => {
    responder()

    await abrirCarregado()

    expect(textosDoCabecalho()[0]).toBe('Novo prêmio')
    expect(screen.getByRole('button', { name: 'Novo prêmio' })).toBeEnabled()
  })

  it('mostra o estado vazio sem prêmios e mantém Novo prêmio disponível', async () => {
    responder({ premios: [] })

    await abrirCarregado()

    expect(screen.getByText('Nenhum prêmio cadastrado.')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Novo prêmio' })).toBeEnabled()
  })

  it('avisa que a fidelidade está desligada e mantém a lista e Novo prêmio', async () => {
    responder({ estabelecimento: { id: 'est-1', fidelidade: false } })

    await abrirCarregado()

    expect(screen.getByRole('summary')).toHaveTextContent(AVISO_FIDELIDADE)
    expect(screen.getByText('30% de desconto')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Novo prêmio' })).toBeEnabled()
  })

  it('não mostra aviso nem selo com a fidelidade ligada', async () => {
    responder()

    await abrirCarregado()

    expect(screen.queryByRole('summary')).not.toBeOnTheScreen()
    expect(screen.queryByText(/Programa ativo/)).not.toBeOnTheScreen()
  })

  it('desabilita Novo prêmio e avisa quando não há serviços', async () => {
    responder({ servicos: [] })

    await abrirCarregado()

    expect(screen.getByRole('button', { name: 'Novo prêmio' })).toBeDisabled()
    expect(screen.getByRole('summary')).toHaveTextContent(AVISO_SEM_SERVICOS)
  })

  it('mostra os dois avisos antes de Novo prêmio, o de fidelidade primeiro', async () => {
    responder({ estabelecimento: { id: 'est-1', fidelidade: false }, servicos: [] })

    await abrirCarregado()

    const avisos = screen.getAllByRole('summary')
    expect(avisos).toHaveLength(2)
    expect(avisos[0]).toHaveTextContent(AVISO_FIDELIDADE)
    expect(avisos[1]).toHaveTextContent(AVISO_SEM_SERVICOS)
    expect(textosDoCabecalho().slice(0, 3)).toEqual([
      'Fidelidade desligada',
      'Cadastre um serviço ',
      'Novo prêmio',
    ])
  })

  it('mostra só a mensagem quando o gestor não tem estabelecimento', async () => {
    responder({ estabelecimento: null })

    await abrir()

    expect(await screen.findByText('Você ainda não possui um estabelecimento cadastrado.')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Novo prêmio' })).not.toBeOnTheScreen()
    expect(screen.queryByTestId('lista-premios')).not.toBeOnTheScreen()
  })

  it('recarrega prêmios, fidelidade e serviços ao puxar a lista', async () => {
    responder()
    await abrirCarregado()
    responder({ estabelecimento: { id: 'est-1', fidelidade: false }, premios: [PREMIOS[1]] })

    await puxarParaAtualizar()

    expect(await screen.findByRole('summary')).toHaveTextContent(AVISO_FIDELIDADE)
    expect(screen.queryByText('30% de desconto')).not.toBeOnTheScreen()
    expect(screen.getByText('50% de desconto')).toBeOnTheScreen()
    expect(buscarEstabelecimentoMock).toHaveBeenCalledTimes(2)
    expect(listarPremiosMock).toHaveBeenCalledTimes(2)
    expect(listarServicosMock).toHaveBeenCalledTimes(2)
  })

  it('recarrega ao voltar para a aba vindo de outra aba', async () => {
    responder()
    await abrirCarregado()
    responder({ premios: [PREMIOS[1]] })

    await trocarDeAbaEVoltar()

    expect(await screen.findByText('50% de desconto')).toBeOnTheScreen()
    expect(screen.queryByText('30% de desconto')).not.toBeOnTheScreen()
    expect(buscarEstabelecimentoMock).toHaveBeenCalledTimes(2)
  })

  it('mostra o erro quando a carga falha e deixa tentar de novo puxando a lista', async () => {
    falhar()
    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.queryByText('Nenhum prêmio cadastrado.')).not.toBeOnTheScreen()
    responder()

    await puxarParaAtualizar()

    expect(await screen.findByText('30% de desconto')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('mantém os prêmios na tela quando uma nova carga falha', async () => {
    responder()
    await abrirCarregado()
    falhar()

    await puxarParaAtualizar()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.getByText('30% de desconto')).toBeOnTheScreen()
  })

  it('tira o erro ao puxar a lista, mesmo antes da resposta', async () => {
    responder()
    await abrirCarregado()
    falhar()
    await puxarParaAtualizar()
    await screen.findByRole('alert')
    buscarEstabelecimentoMock.mockReturnValue(new Promise(() => {}))

    await puxarParaAtualizar()

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('tira o erro ao trocar de aba e voltar', async () => {
    falhar()
    await abrir()
    await screen.findByRole('alert')
    buscarEstabelecimentoMock.mockReturnValue(new Promise(() => {}))

    await trocarDeAbaEVoltar()

    expect(within(screen.getByTestId('lista-premios')).queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('ignora a resposta de uma carga mais antiga', async () => {
    responder()
    await abrirCarregado()
    let responderAntiga: (valor: Premio[]) => void = () => {}
    listarPremiosMock.mockReturnValueOnce(new Promise((resolver) => (responderAntiga = resolver)))
    await puxarParaAtualizar()
    listarPremiosMock.mockResolvedValueOnce([PREMIOS[1]])
    await puxarParaAtualizar()
    await screen.findByText('50% de desconto')

    await act(async () => responderAntiga([PREMIOS[0]]))

    expect(screen.getByText('50% de desconto')).toBeOnTheScreen()
    expect(screen.queryByText('30% de desconto')).not.toBeOnTheScreen()
  })
})
