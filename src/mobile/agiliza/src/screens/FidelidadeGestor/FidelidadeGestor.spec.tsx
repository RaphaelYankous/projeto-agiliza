import { act, fireEvent, renderRouter, screen, testRouter, within } from 'expo-router/testing-library'
import { Text } from 'react-native'
import EditarPremio from '@/app/(logado)/gestor/premios/[id]'
import NovoPremio from '@/app/(logado)/gestor/premios/novo'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { LayoutTabs } from '@/navigation/LayoutTabs'
import type { Aba } from '@/navigation/tabs'
import {
  buscarMeuEstabelecimento,
  listarServicos,
  type MeuEstabelecimento,
  type Servico,
} from '@/services/estabelecimentoService'
import { atualizarPremio, criarPremio, excluirPremio, listarPremios, type Premio } from '@/services/premiosService'
import { FidelidadeGestor } from './FidelidadeGestor'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

jest.mock('@/services/estabelecimentoService', () => ({
  buscarMeuEstabelecimento: jest.fn(),
  listarServicos: jest.fn(),
}))

jest.mock('@/services/premiosService', () => {
  const real = jest.requireActual('@/services/premiosService')
  return { ...real, listarPremios: jest.fn(), criarPremio: jest.fn(), atualizarPremio: jest.fn(), excluirPremio: jest.fn() }
})

const buscarEstabelecimentoMock = jest.mocked(buscarMeuEstabelecimento)
const listarServicosMock = jest.mocked(listarServicos)
const listarPremiosMock = jest.mocked(listarPremios)
const criarPremioMock = jest.mocked(criarPremio)
const atualizarPremioMock = jest.mocked(atualizarPremio)
const excluirPremioMock = jest.mocked(excluirPremio)

const ERRO_CARGA = 'Não foi possível carregar os prêmios agora. Tente novamente em instantes.'
const ERRO_EXCLUSAO = 'Não foi possível excluir o prêmio agora. Tente novamente em instantes.'
const AVISO_FIDELIDADE =
  'Fidelidade desligada. Os clientes não veem estes prêmios. Ligue o programa nos dados do estabelecimento.'
const AVISO_SEM_SERVICOS =
  'Cadastre um serviço antes de criar um prêmio. Cada prêmio é um desconto num serviço do estabelecimento.'

const ESTABELECIMENTO: MeuEstabelecimento = { id: 'est-1', fidelidade: true }
const SERVICOS: Servico[] = [
  { id: 'srv-1', nome: 'Corte Clássico', preco: 4500 },
  { id: 'srv-2', nome: 'Barba completa', preco: 3500 },
]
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
  return renderRouter(
    {
      'gestor/_layout': LayoutStacks,
      'gestor/(tabs)/_layout': () => <LayoutTabs abas={ABAS} />,
      'gestor/(tabs)/fidelidade': FidelidadeGestor,
      'gestor/(tabs)/perfil': () => <Text>Tela do perfil</Text>,
      'gestor/premios/novo': NovoPremio,
      'gestor/premios/[id]': EditarPremio,
    },
    { initialUrl: '/gestor/fidelidade' },
  )
}

async function abrirCarregado() {
  const rotas = await abrir()
  await screen.findByRole('button', { name: 'Novo prêmio' })
  return rotas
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
    criarPremioMock.mockReset()
    atualizarPremioMock.mockReset()
    excluirPremioMock.mockReset()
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

  describe('formulário do prêmio', () => {
    function tituloDaPilha() {
      const cabecalhos = screen.container.queryAll((elemento) => elemento.type === 'RNSScreenStackHeaderConfig')
      return cabecalhos.at(-1)?.props.title
    }

    it('abre Novo prêmio em pilha com Salvar prêmio', async () => {
      responder()
      const rotas = await abrirCarregado()

      await fireEvent.press(screen.getByRole('button', { name: 'Novo prêmio' }))

      expect(await screen.findByRole('button', { name: 'Salvar prêmio' })).toBeOnTheScreen()
      expect(tituloDaPilha()).toBe('Novo prêmio')
      expect(rotas.getPathname()).toBe('/gestor/premios/novo')
      expect(listarServicosMock).toHaveBeenLastCalledWith('est-1')
    })

    it('abre Editar prêmio com os dados do prêmio e Salvar alterações', async () => {
      responder()
      const rotas = await abrirCarregado()

      await fireEvent.press(screen.getByRole('button', { name: 'Editar prêmio 50% de desconto, Barba completa' }))

      expect(await screen.findByRole('button', { name: 'Salvar alterações' })).toBeOnTheScreen()
      expect(tituloDaPilha()).toBe('Editar prêmio')
      expect(screen.getByRole('radio', { name: /Barba completa/ })).toBeChecked()
      expect(screen.getByLabelText('Desconto (%)')).toHaveDisplayValue('50')
      expect(screen.getByLabelText('Pontos para resgate')).toHaveDisplayValue('200')
      expect(rotas.getPathname()).toBe('/gestor/premios/p-2')
    })

    it('volta à lista atualizada com Prêmio cadastrado. depois de criar', async () => {
      responder()
      criarPremioMock.mockResolvedValue()
      const rotas = await abrirCarregado()
      await fireEvent.press(screen.getByRole('button', { name: 'Novo prêmio' }))
      await screen.findByRole('button', { name: 'Salvar prêmio' })
      const novo: Premio = { id: 'p-3', desconto: 10, pontosNecessarios: 50, servico: SERVICOS[0] }
      listarPremiosMock.mockResolvedValue([...PREMIOS, novo])

      await fireEvent.press(screen.getByRole('radio', { name: /Corte Clássico/ }))
      await fireEvent.changeText(screen.getByLabelText('Desconto (%)'), '10')
      await fireEvent.changeText(screen.getByLabelText('Pontos para resgate'), '50')
      await fireEvent.press(screen.getByRole('button', { name: 'Salvar prêmio' }))

      expect(await screen.findByText('Prêmio cadastrado.')).toBeOnTheScreen()
      expect(await screen.findByText('10% de desconto')).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/fidelidade')
      expect(testRouter.canGoBack()).toBe(false)
    })

    it('volta à lista atualizada com Prêmio atualizado. depois de editar', async () => {
      responder()
      atualizarPremioMock.mockResolvedValue()
      await abrirCarregado()
      await fireEvent.press(screen.getByRole('button', { name: 'Editar prêmio 30% de desconto, Corte Clássico' }))
      await screen.findByRole('button', { name: 'Salvar alterações' })
      listarPremiosMock.mockResolvedValue([{ ...PREMIOS[0], desconto: 40 }, PREMIOS[1]])

      await fireEvent.changeText(screen.getByLabelText('Desconto (%)'), '40')
      await fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))

      expect(atualizarPremioMock).toHaveBeenCalledWith('p-1', {
        servicoId: 'srv-1',
        desconto: 40,
        pontosNecessarios: 150,
      })
      expect(await screen.findByText('Prêmio atualizado.')).toBeOnTheScreen()
      expect(await screen.findByText('40% de desconto')).toBeOnTheScreen()
      expect(screen.queryByText('30% de desconto')).not.toBeOnTheScreen()
    })

    it('tira a mensagem de sucesso ao trocar de aba e voltar', async () => {
      responder()
      criarPremioMock.mockResolvedValue()
      await abrirCarregado()
      await fireEvent.press(screen.getByRole('button', { name: 'Novo prêmio' }))
      await screen.findByRole('button', { name: 'Salvar prêmio' })
      await fireEvent.press(screen.getByRole('radio', { name: /Corte Clássico/ }))
      await fireEvent.changeText(screen.getByLabelText('Desconto (%)'), '10')
      await fireEvent.changeText(screen.getByLabelText('Pontos para resgate'), '50')
      await fireEvent.press(screen.getByRole('button', { name: 'Salvar prêmio' }))
      await screen.findByText('Prêmio cadastrado.')

      await trocarDeAbaEVoltar()

      expect(await screen.findByText('30% de desconto')).toBeOnTheScreen()
      expect(screen.queryByText('Prêmio cadastrado.')).not.toBeOnTheScreen()
    })

    it('descarta o formulário ao voltar, sem enviar nem pedir confirmação', async () => {
      responder()
      const rotas = await abrirCarregado()
      await fireEvent.press(screen.getByRole('button', { name: 'Novo prêmio' }))
      await screen.findByRole('button', { name: 'Salvar prêmio' })
      await fireEvent.changeText(screen.getByLabelText('Desconto (%)'), '10')

      await act(async () => testRouter.back())

      expect(rotas.getPathname()).toBe('/gestor/fidelidade')
      expect(await screen.findByText('30% de desconto')).toBeOnTheScreen()
      expect(screen.queryByLabelText('Desconto (%)')).not.toBeOnTheScreen()
      expect(criarPremioMock).not.toHaveBeenCalled()
    })
  })

  describe('exclusão do prêmio', () => {
    async function pedirExclusaoDaBarba() {
      await fireEvent.press(screen.getByRole('button', { name: 'Excluir prêmio 50% de desconto, Barba completa' }))
    }

    it('abre a confirmação com o serviço, o desconto e os pontos do prêmio', async () => {
      responder()
      await abrirCarregado()

      await pedirExclusaoDaBarba()

      expect(screen.getByRole('header', { name: 'Excluir prêmio?' })).toBeOnTheScreen()
      expect(screen.getByText('O prêmio deixa de aparecer para os clientes.')).toBeOnTheScreen()
      expect(screen.getByText('Serviço')).toBeOnTheScreen()
      expect(screen.getAllByText('Barba completa')).toHaveLength(2)
      expect(screen.getByText('50%')).toBeOnTheScreen()
      expect(screen.getByText('Pontos para resgate')).toBeOnTheScreen()
      expect(screen.getAllByText('200 pts')).toHaveLength(2)
      expect(screen.getByRole('button', { name: 'Excluir prêmio' })).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeOnTheScreen()
    })

    it('fecha sem excluir ao tocar Cancelar', async () => {
      responder()
      await abrirCarregado()
      await pedirExclusaoDaBarba()

      await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))

      expect(screen.queryByText('Excluir prêmio?')).not.toBeOnTheScreen()
      expect(screen.getByText('50% de desconto')).toBeOnTheScreen()
      expect(excluirPremioMock).not.toHaveBeenCalled()
    })

    it('fecha sem excluir quando o painel é dispensado', async () => {
      responder()
      await abrirCarregado()
      await pedirExclusaoDaBarba()

      await fireEvent.press(screen.getByRole('button', { name: 'Fechar painel' }))

      expect(screen.queryByText('Excluir prêmio?')).not.toBeOnTheScreen()
      expect(excluirPremioMock).not.toHaveBeenCalled()
    })

    it('mantém o painel aberto e bloqueado enquanto a exclusão não termina', async () => {
      responder()
      excluirPremioMock.mockReturnValue(new Promise(() => {}))
      await abrirCarregado()
      await pedirExclusaoDaBarba()

      await act(async () => {
        fireEvent.press(screen.getByRole('button', { name: 'Excluir prêmio' }))
      })

      const excluindo = screen.getByRole('button', { name: 'Excluindo…' })
      expect(excluindo).toBeDisabled()
      expect(excluindo).toBeBusy()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Fechar painel' })).toBeDisabled()
      expect(screen.getByText('Excluir prêmio?')).toBeOnTheScreen()
      expect(excluirPremioMock).toHaveBeenCalledWith('p-2')
    })

    it('tira o prêmio da lista e mostra Prêmio excluído. depois de excluir', async () => {
      responder()
      excluirPremioMock.mockResolvedValue()
      await abrirCarregado()
      await pedirExclusaoDaBarba()

      await fireEvent.press(screen.getByRole('button', { name: 'Excluir prêmio' }))

      expect(await screen.findByText('Prêmio excluído.')).toBeOnTheScreen()
      expect(screen.queryByText('50% de desconto')).not.toBeOnTheScreen()
      expect(screen.getByText('30% de desconto')).toBeOnTheScreen()
      expect(screen.queryByText('Excluir prêmio?')).not.toBeOnTheScreen()
      expect(listarPremiosMock).toHaveBeenCalledTimes(1)
    })

    it('fecha o painel, mantém o prêmio e mostra o erro quando a exclusão falha', async () => {
      responder()
      excluirPremioMock.mockRejectedValue(new Error('falhou'))
      await abrirCarregado()
      await pedirExclusaoDaBarba()

      await fireEvent.press(screen.getByRole('button', { name: 'Excluir prêmio' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_EXCLUSAO)
      expect(screen.getByText('50% de desconto')).toBeOnTheScreen()
      expect(screen.queryByText('Excluir prêmio?')).not.toBeOnTheScreen()
    })

    it('tira a mensagem anterior ao confirmar uma nova exclusão', async () => {
      responder()
      excluirPremioMock.mockRejectedValueOnce(new Error('falhou'))
      await abrirCarregado()
      await pedirExclusaoDaBarba()
      await fireEvent.press(screen.getByRole('button', { name: 'Excluir prêmio' }))
      await screen.findByRole('alert')
      excluirPremioMock.mockReturnValue(new Promise(() => {}))
      await pedirExclusaoDaBarba()

      await act(async () => {
        fireEvent.press(screen.getByRole('button', { name: 'Excluir prêmio' }))
      })

      expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    })
  })
})
