import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library'
import { Text } from 'react-native'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import {
  buscarMeuEstabelecimento,
  type MeuEstabelecimento,
} from '@/services/estabelecimentoService'
import {
  ServicoError,
  atualizarServico,
  cadastrarServico,
  excluirServico,
  listarServicos,
  type ServicoCriado,
  type ServicoDaLista,
} from '@/services/servicosService'
import { ServicosGestor } from './ServicosGestor'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

jest.mock('@/services/estabelecimentoService', () => ({
  buscarMeuEstabelecimento: jest.fn(),
}))

jest.mock('@/services/servicosService', () => {
  const real = jest.requireActual('@/services/servicosService')
  return {
    ...real,
    listarServicos: jest.fn(),
    cadastrarServico: jest.fn(),
    atualizarServico: jest.fn(),
    excluirServico: jest.fn(),
  }
})

const buscarEstabelecimentoMock = jest.mocked(buscarMeuEstabelecimento)
const listarServicosMock = jest.mocked(listarServicos)
const cadastrarServicoMock = jest.mocked(cadastrarServico)
const atualizarServicoMock = jest.mocked(atualizarServico)
const excluirServicoMock = jest.mocked(excluirServico)

const ERRO_CARGA = 'Não foi possível carregar os serviços agora. Tente novamente em instantes.'
const TITULO = 'Excluir serviço'
const DESCRICAO = /Ele deixa de aparecer no catálogo e nos serviços dos profissionais/
const AVISO_PLURAL = 'Este serviço possui 2 prêmios de fidelidade vinculados, que também serão excluídos junto com o serviço.'
const AVISO_SINGULAR = 'Este serviço possui 1 prêmio de fidelidade vinculado, que também será excluído junto com o serviço.'
const VAZIO = 'Nenhum serviço cadastrado'
const CONVITE = 'Cadastre o primeiro serviço do seu estabelecimento.'
const SUBTITULO = 'Gerencie os serviços e catálogo do seu estabelecimento.'

const ESTABELECIMENTO: MeuEstabelecimento = { id: 'est-1', fidelidade: true }
const CORTE: ServicoDaLista = {
  id: 'serv-1',
  nome: 'Corte e barba',
  preco: 7000,
  descricao: 'Corte completo + barba alinhada.',
  duracao: 50,
  pontoFidelidade: 10,
  quantidadePremios: 2,
}
const BARBA: ServicoDaLista = {
  id: 'serv-2',
  nome: 'Barba',
  preco: 2000,
  descricao: 'Acabamento de barba.',
  duracao: 20,
  pontoFidelidade: 5,
  quantidadePremios: 0,
}

function responder({
  estabelecimento = ESTABELECIMENTO as MeuEstabelecimento | null,
  servicos = [CORTE, BARBA],
} = {}) {
  buscarEstabelecimentoMock.mockResolvedValue(estabelecimento)
  listarServicosMock.mockResolvedValue(servicos)
}

function falhar() {
  buscarEstabelecimentoMock.mockRejectedValue(new Error('falhou'))
}

async function abrir() {
  return renderRouter(
    {
      'gestor/_layout': LayoutStacks,
      'gestor/(tabs)/_layout': () => <Text>Abas</Text>,
      'gestor/servicos': ServicosGestor,
    },
    { initialUrl: '/gestor/servicos' },
  )
}

async function abrirCarregado() {
  const rotas = await abrir()
  await screen.findByRole('button', { name: 'Cadastrar novo serviço' })
  return rotas
}

async function puxarParaAtualizar() {
  const lista = screen.getByTestId('lista-servicos')
  await act(async () => {
    lista.props.refreshControl.props.onRefresh()
  })
}

function textosNaOrdem(padrao: RegExp) {
  return screen.getAllByText(padrao).map((elemento) => String(elemento.props.children))
}

async function preencherFormulario() {
  await fireEvent.changeText(screen.getByLabelText('Nome'), 'Massagem')
  await fireEvent.changeText(screen.getByLabelText('Preço (R$)'), '9000')
  await fireEvent.changeText(screen.getByLabelText('Duração (minutos)'), '60')
  await fireEvent.changeText(screen.getByLabelText('Descrição'), 'Massagem relaxante.')
}

describe('ServicosGestor', () => {
  beforeEach(() => {
    buscarEstabelecimentoMock.mockReset()
    listarServicosMock.mockReset()
    cadastrarServicoMock.mockReset()
    atualizarServicoMock.mockReset()
    excluirServicoMock.mockReset()
  })

  it('mostra só o indicador de carregamento enquanto a primeira carga não termina', async () => {
    buscarEstabelecimentoMock.mockReturnValue(new Promise(() => {}))

    await abrir()

    expect(screen.getByLabelText('Carregando serviços')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Cadastrar novo serviço' })).not.toBeOnTheScreen()
    expect(screen.queryByText(SUBTITULO)).not.toBeOnTheScreen()
    expect(screen.queryByText(VAZIO)).not.toBeOnTheScreen()
  })

  it('busca os serviços do estabelecimento do gestor', async () => {
    responder()

    await abrirCarregado()

    expect(listarServicosMock).toHaveBeenCalledWith('est-1')
  })

  it('mostra o título Serviços e a descrição centralizados antes da lista', async () => {
    responder()

    await abrirCarregado()

    expect(screen.getByText('Serviços')).toBeOnTheScreen()
    expect(screen.getByText(SUBTITULO)).toBeOnTheScreen()
    expect(
      textosNaOrdem(/^(Serviços|Gerencie os serviços e catálogo do seu estabelecimento\.|Cadastrar novo serviço|Corte e barba)$/),
    ).toEqual(['Serviços', SUBTITULO, 'Cadastrar novo serviço', 'Corte e barba'])
  })

  it('mostra os serviços na ordem da API, com preço formatado e duração', async () => {
    responder({ servicos: [BARBA, CORTE] })

    await abrirCarregado()

    const nomes = screen.getAllByText(/^(Corte e barba|Barba)$/).map((elemento) => elemento.props.children)
    expect(nomes).toEqual(['Barba', 'Corte e barba'])
    expect(screen.getByText(/R\$\s20,00 • 20 minutos/)).toBeOnTheScreen()
    expect(screen.getByText(/R\$\s70,00 • 50 minutos/)).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Editar Corte e barba' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Excluir Corte e barba' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Editar Barba' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Excluir Barba' })).toBeOnTheScreen()
  })

  it('mostra o estado vazio com o convite e mantém Cadastrar novo serviço disponível', async () => {
    responder({ servicos: [] })

    await abrirCarregado()

    expect(screen.getByText(VAZIO)).toBeOnTheScreen()
    expect(screen.getByText(CONVITE)).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Cadastrar novo serviço' })).toBeEnabled()
  })

  it('mostra só a mensagem quando o gestor não tem estabelecimento', async () => {
    responder({ estabelecimento: null })

    await abrir()

    expect(await screen.findByText('Você ainda não possui um estabelecimento cadastrado.')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Cadastrar novo serviço' })).not.toBeOnTheScreen()
    expect(screen.queryByTestId('lista-servicos')).not.toBeOnTheScreen()
  })

  it('recarrega os serviços ao puxar a lista', async () => {
    responder()
    await abrirCarregado()
    responder({ servicos: [BARBA] })

    await puxarParaAtualizar()

    expect(await screen.findByText('Barba')).toBeOnTheScreen()
    expect(screen.queryByText('Corte e barba')).not.toBeOnTheScreen()
    expect(listarServicosMock).toHaveBeenCalledTimes(2)
  })

  it('mostra o erro quando a carga falha e deixa tentar de novo puxando a lista', async () => {
    responder()
    await abrirCarregado()
    falhar()

    await puxarParaAtualizar()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.getByText('Corte e barba')).toBeOnTheScreen()

    responder()
    await puxarParaAtualizar()

    expect(await screen.findByText('Corte e barba')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  describe('cadastro', () => {
    it('abre o formulário de novo serviço ao tocar Cadastrar novo serviço', async () => {
      responder()
      await abrirCarregado()

      await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar novo serviço' }))

      expect(await screen.findByText('Novo serviço')).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Cadastrar serviço' })).toBeOnTheScreen()
    })

    it('cadastra o serviço com os valores em centavos e mostra a mensagem de sucesso', async () => {
      const criado: ServicoCriado = {
        id: 'serv-9',
        nome: 'Massagem',
        preco: 9000,
        descricao: 'Massagem relaxante.',
        duracao: 60,
        pontoFidelidade: 0,
        estabelecimentoId: 'est-1',
      }
      responder()
      cadastrarServicoMock.mockResolvedValue(criado)
      await abrirCarregado()
      await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar novo serviço' }))
      await screen.findByText('Novo serviço')
      await preencherFormulario()

      await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar serviço' }))

      expect(await screen.findByRole('summary', { name: 'Serviço Massagem cadastrado com sucesso.' })).toBeOnTheScreen()
      expect(cadastrarServicoMock).toHaveBeenCalledWith('est-1', {
        nome: 'Massagem',
        preco: 9000,
        descricao: 'Massagem relaxante.',
        duracao: 60,
        pontoFidelidade: 0,
      })
      expect(screen.getByText('Massagem')).toBeOnTheScreen()
      expect(screen.getByText(/R\$\s90,00 • 60 minutos/)).toBeOnTheScreen()
      expect(screen.queryByText('Novo serviço')).not.toBeOnTheScreen()
    })

    it('mantém o formulário aberto e mostra o erro da API quando o cadastro é recusado', async () => {
      const recusa = 'Alguns dados foram recusados pelo servidor. Revise os campos e tente novamente.'
      responder()
      cadastrarServicoMock.mockRejectedValue(new ServicoError(recusa))
      await abrirCarregado()
      await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar novo serviço' }))
      await screen.findByText('Novo serviço')
      await preencherFormulario()

      await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar serviço' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(recusa)
      expect(screen.getByText('Novo serviço')).toBeOnTheScreen()
      expect(screen.queryByRole('summary', { name: /cadastrado com sucesso/ })).not.toBeOnTheScreen()
    })
  })

  describe('edição', () => {
    it('abre o formulário com o serviço preenchido e o preço em centavos', async () => {
      responder()
      await abrirCarregado()

      await fireEvent.press(screen.getByRole('button', { name: 'Editar Barba' }))

      expect(await screen.findByText('Editar serviço')).toBeOnTheScreen()
      expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Barba')
      expect(screen.getByLabelText('Preço (R$)')).toHaveDisplayValue('20,00')
      expect(screen.getByLabelText('Duração (minutos)')).toHaveDisplayValue('20')
      expect(screen.getByLabelText('Descrição')).toHaveDisplayValue('Acabamento de barba.')
      expect(screen.getByLabelText('Pontos de fidelidade')).toHaveDisplayValue('5')
    })

    it('atualiza o serviço na lista e mostra a mensagem de sucesso', async () => {
      responder()
      atualizarServicoMock.mockResolvedValue()
      await abrirCarregado()
      await fireEvent.press(screen.getByRole('button', { name: 'Editar Barba' }))
      await screen.findByText('Editar serviço')
      await fireEvent.changeText(screen.getByLabelText('Nome'), 'Barba completa')

      await fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))

      expect(await screen.findByRole('summary', { name: 'Serviço Barba completa atualizado com sucesso.' })).toBeOnTheScreen()
      expect(atualizarServicoMock).toHaveBeenCalledWith('est-1', 'serv-2', {
        nome: 'Barba completa',
        preco: 2000,
        descricao: 'Acabamento de barba.',
        duracao: 20,
        pontoFidelidade: 5,
      })
      expect(screen.getByText('Barba completa')).toBeOnTheScreen()
      expect(screen.queryByText('Editar serviço')).not.toBeOnTheScreen()
    })

    it('mostra o erro da API no formulário quando a atualização é recusada', async () => {
      const recusa = 'Serviço não encontrado. Atualize a tela e tente novamente.'
      responder()
      atualizarServicoMock.mockRejectedValue(new ServicoError(recusa))
      await abrirCarregado()
      await fireEvent.press(screen.getByRole('button', { name: 'Editar Barba' }))
      await screen.findByText('Editar serviço')

      await fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(recusa)
      expect(screen.getByText('Editar serviço')).toBeOnTheScreen()
      expect(screen.getByText('Barba')).toBeOnTheScreen()
    })
  })

  describe('exclusão', () => {
    const SUCESSO = 'Serviço Corte e barba excluído com sucesso.'
    const RECUSA =
      'O serviço tem agendamentos vinculados. Cancele ou conclua esses agendamentos antes de excluir.'

    async function pedirExclusaoDoCorte() {
      await fireEvent.press(screen.getByRole('button', { name: 'Excluir Corte e barba' }))
    }

    async function confirmar() {
      await fireEvent.press(screen.getByRole('button', { name: 'Excluir' }))
    }

    it('abre a confirmação com o nome em destaque, o aviso dos prêmios e os dois botões em linha', async () => {
      responder()
      await abrirCarregado()

      await pedirExclusaoDoCorte()

      expect(screen.getByRole('header', { name: TITULO })).toBeOnTheScreen()
      expect(screen.getByText(DESCRICAO)).toBeOnTheScreen()
      expect(screen.getAllByText('Corte e barba')).toHaveLength(2)
      expect(screen.getByRole('summary')).toHaveTextContent(AVISO_PLURAL)
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Excluir' })).toBeOnTheScreen()
    })

    it('escreve o aviso dos prêmios no singular', async () => {
      responder({ servicos: [{ ...CORTE, quantidadePremios: 1 }] })
      await abrirCarregado()

      await pedirExclusaoDoCorte()

      expect(screen.getByRole('summary')).toHaveTextContent(AVISO_SINGULAR)
    })

    it('não mostra aviso de prêmios quando o serviço não tem prêmios', async () => {
      responder()
      await abrirCarregado()

      await fireEvent.press(screen.getByRole('button', { name: 'Excluir Barba' }))

      expect(screen.getByRole('header', { name: TITULO })).toBeOnTheScreen()
      expect(screen.queryByRole('summary')).not.toBeOnTheScreen()
    })

    it('fecha sem excluir ao tocar Cancelar', async () => {
      responder()
      await abrirCarregado()
      await pedirExclusaoDoCorte()

      await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))

      expect(screen.queryByText(TITULO)).not.toBeOnTheScreen()
      expect(screen.getByText('Corte e barba')).toBeOnTheScreen()
      expect(excluirServicoMock).not.toHaveBeenCalled()
    })

    it('tira o serviço da lista e mostra a mensagem de sucesso depois de excluir', async () => {
      responder()
      excluirServicoMock.mockResolvedValue()
      await abrirCarregado()
      await pedirExclusaoDoCorte()

      await confirmar()

      expect(await screen.findByRole('summary', { name: SUCESSO })).toBeOnTheScreen()
      expect(screen.queryByText('Corte e barba')).not.toBeOnTheScreen()
      expect(screen.getByText('Barba')).toBeOnTheScreen()
      expect(screen.queryByText(TITULO)).not.toBeOnTheScreen()
      expect(excluirServicoMock).toHaveBeenCalledWith('est-1', 'serv-1')
      expect(listarServicosMock).toHaveBeenCalledTimes(1)
    })

    it('mantém o painel aberto e bloqueado enquanto a exclusão não termina', async () => {
      responder()
      excluirServicoMock.mockReturnValue(new Promise(() => {}))
      await abrirCarregado()
      await pedirExclusaoDoCorte()

      await act(async () => {
        fireEvent.press(screen.getByRole('button', { name: 'Excluir' }))
      })

      const excluindo = screen.getByRole('button', { name: 'Excluindo…' })
      expect(excluindo).toBeBusy()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Fechar painel' })).toBeDisabled()
      expect(screen.getByRole('header', { name: TITULO })).toBeOnTheScreen()
      expect(excluirServicoMock).toHaveBeenCalledWith('est-1', 'serv-1')
    })

    it('mostra o estado vazio ao excluir o último serviço', async () => {
      responder({ servicos: [BARBA] })
      excluirServicoMock.mockResolvedValue()
      await abrirCarregado()

      await fireEvent.press(screen.getByRole('button', { name: 'Excluir Barba' }))
      await confirmar()

      expect(await screen.findByText(VAZIO)).toBeOnTheScreen()
      expect(screen.getByText(CONVITE)).toBeOnTheScreen()
    })

    it('fecha o painel, mantém o serviço e mostra a mensagem da API quando a exclusão é recusada', async () => {
      responder()
      excluirServicoMock.mockRejectedValue(new ServicoError(RECUSA))
      await abrirCarregado()
      await pedirExclusaoDoCorte()

      await confirmar()

      expect(await screen.findByRole('alert')).toHaveTextContent(RECUSA)
      expect(screen.getByText('Corte e barba')).toBeOnTheScreen()
      expect(screen.queryByText(TITULO)).not.toBeOnTheScreen()
    })

    it('mostra o erro inesperado quando a falha não vem do serviço', async () => {
      responder()
      excluirServicoMock.mockRejectedValue(new Error('falhou'))
      await abrirCarregado()
      await pedirExclusaoDoCorte()

      await confirmar()

      expect(await screen.findByRole('alert')).toHaveTextContent('Ocorreu um erro inesperado. Tente novamente.')
    })

    it('tira a mensagem de sucesso ao puxar a lista', async () => {
      responder()
      excluirServicoMock.mockResolvedValue()
      await abrirCarregado()
      await pedirExclusaoDoCorte()
      await confirmar()
      await screen.findByText(SUCESSO)

      await puxarParaAtualizar()

      expect(screen.queryByText(SUCESSO)).not.toBeOnTheScreen()
    })
  })
})
