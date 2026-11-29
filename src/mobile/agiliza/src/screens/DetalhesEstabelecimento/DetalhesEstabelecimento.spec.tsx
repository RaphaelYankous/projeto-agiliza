import { act, fireEvent, renderRouter, screen, testRouter, waitFor } from 'expo-router/testing-library'
import { Text } from 'react-native'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { EscolhaHorarios } from '@/screens/EscolhaHorarios/EscolhaHorarios'
import {
  buscarFuncionamentoEstabelecimento,
  listarHorariosDisponiveis,
} from '@/services/agendamentosService'
import {
  buscarEstabelecimento,
  listarServicosPublicos,
} from '@/services/estabelecimentoService'
import { listarProfissionaisPublicos } from '@/services/profissionaisService'
import { DetalhesEstabelecimento } from './DetalhesEstabelecimento'

jest.mock('@/services/estabelecimentoService', () => ({
  buscarEstabelecimento: jest.fn(),
  listarServicosPublicos: jest.fn(),
}))

jest.mock('@/services/profissionaisService', () => ({
  listarProfissionaisPublicos: jest.fn(),
}))

jest.mock('@/services/agendamentosService', () => ({
  buscarFuncionamentoEstabelecimento: jest.fn(),
  criarAgendamento: jest.fn(),
  listarHorariosDisponiveis: jest.fn(),
}))

const buscarEstabelecimentoMock = jest.mocked(buscarEstabelecimento)
const listarServicosMock = jest.mocked(listarServicosPublicos)
const listarProfissionaisMock = jest.mocked(listarProfissionaisPublicos)
const funcionamentoMock = jest.mocked(buscarFuncionamentoEstabelecimento)
const horariosMock = jest.mocked(listarHorariosDisponiveis)

async function abrir() {
  return renderRouter(
    {
      'cliente/_layout': LayoutStacks,
      'cliente/(tabs)/_layout': () => <Text>Abas</Text>,
      'cliente/estabelecimento/[id]': DetalhesEstabelecimento,
      'cliente/horarios': EscolhaHorarios,
      'cliente/fidelidade/[id]': () => <Text>Tela de prêmios</Text>,
    },
    { initialUrl: '/cliente/estabelecimento/est-1' },
  )
}

function profissional(id: string, nome: string, servicos: string[], temHorarios = true) {
  return {
    id,
    nome,
    sobrenome: 'Silva',
    email: '',
    foto: null,
    servicos: servicos.map((servicoId) => ({ id: servicoId, nome: servicoId })),
    temHorarios,
  }
}

async function puxarParaAtualizar() {
  await act(async () => screen.getByTestId('detalhes-estabelecimento').props.refreshControl.props.onRefresh())
}

function atualizando() {
  return screen.getByTestId('detalhes-estabelecimento').props.refreshControl.props.refreshing
}

function tituloDaPilha() {
  const cabecalhos = screen.container.queryAll((elemento) => elemento.type === 'RNSScreenStackHeaderConfig')
  return cabecalhos.at(-1)?.props.title
}

describe('DetalhesEstabelecimento', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    funcionamentoMock.mockResolvedValue({ nome: 'Salão Cabelo & Cia', horarioAbertura: '09:00:00', horarioFechamento: '18:00:00' })
    horariosMock.mockResolvedValue([])
    buscarEstabelecimentoMock.mockResolvedValue({
      id: 'est-1',
      nome: 'Salão Cabelo & Cia',
      endereco: 'Av. Afonso Pena, 1500',
      descricao: 'Corte e tratamento de cabelo',
      telefone: '31999990000',
      horarioAbertura: '09:00:00',
      horarioFechamento: '18:00:00',
    })
    listarServicosMock.mockResolvedValue([{ id: 'serv-1', nome: 'Corte', preco: 8000, duracao: 30 }])
    listarProfissionaisMock.mockResolvedValue([{
      id: 'prof-1',
      nome: 'Ana',
      sobrenome: 'Silva',
      email: '',
      foto: null,
      servicos: [{ id: 'serv-1', nome: 'Corte' }],
      temHorarios: true,
    }])
  })

  it('mostra o serviço, permite escolher profissional e exibe o botão de agendamento', async () => {
    await abrir()

    expect(await screen.findByText('Corte e tratamento de cabelo')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: /Corte/ })).toBeOnTheScreen()
    expect(screen.queryByRole('radio', { name: 'Ana Silva' })).not.toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Agendar horário' })).toBeDisabled()

    await fireEvent.press(screen.getByRole('radio', { name: /Corte/ }))

    expect(await screen.findByRole('radio', { name: 'Ana Silva' })).toBeOnTheScreen()
    expect(screen.getByTestId('opcao-sem-foto-prof-1')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('radio', { name: 'Ana Silva' }))

    await waitFor(() => expect(screen.getByRole('button', { name: 'Agendar horário' })).toBeEnabled())
  })

  it('lista apenas os profissionais que prestam o serviço selecionado', async () => {
    listarProfissionaisMock.mockResolvedValue([
      {
        id: 'prof-1',
        nome: 'Ana',
        sobrenome: 'Silva',
        email: '',
        foto: null,
        servicos: [{ id: 'serv-1', nome: 'Corte' }],
        temHorarios: true,
      },
      {
        id: 'prof-2',
        nome: 'Bruno',
        sobrenome: 'Souza',
        email: '',
        foto: null,
        servicos: [{ id: 'serv-2', nome: 'Escova' }],
        temHorarios: true,
      },
    ])

    await abrir()

    await fireEvent.press(await screen.findByRole('radio', { name: /Corte/ }))

    expect(await screen.findByRole('radio', { name: 'Ana Silva' })).toBeOnTheScreen()
    expect(screen.queryByRole('radio', { name: 'Bruno Souza' })).not.toBeOnTheScreen()
  })

  it('mostra a foto do profissional ao lado do nome na lista de escolha', async () => {
    listarProfissionaisMock.mockResolvedValue([
      {
        id: 'prof-1',
        nome: 'Ana',
        sobrenome: 'Silva',
        email: '',
        foto: 'https://cdn.agiliza.dev/ana.jpg',
        servicos: [{ id: 'serv-1', nome: 'Corte' }],
        temHorarios: true,
      },
    ])

    await abrir()

    await fireEvent.press(await screen.findByRole('radio', { name: /Corte/ }))

    expect(await screen.findByTestId('foto-opcao-prof-1')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: 'Ana Silva' })).toBeOnTheScreen()
    expect(screen.queryByTestId('opcao-sem-foto-prof-1')).not.toBeOnTheScreen()
  })

  it('mostra o preço e a duração de cada serviço', async () => {
    listarServicosMock.mockResolvedValue([
      { id: 'serv-1', nome: 'Corte', preco: 8000, duracao: 30 },
      { id: 'serv-2', nome: 'Coloração', preco: 12000, duracao: 90 },
    ])

    await abrir()

    expect(await screen.findByText(/^R\$\s80,00 · 30 min$/)).toBeOnTheScreen()
    expect(screen.getByText(/^R\$\s120,00 · 90 min$/)).toBeOnTheScreen()
  })

  it('não mostra mais o aviso de que a escolha de horário será adicionada depois', async () => {
    await abrir()

    await screen.findByRole('radio', { name: /Corte/ })
    expect(screen.queryByText('A escolha da data e do horário será adicionada depois.')).not.toBeOnTheScreen()
  })

  it('abre a escolha de horários em pilha com o serviço, a duração e o profissional escolhidos', async () => {
    const rotas = await abrir()

    await fireEvent.press(await screen.findByRole('radio', { name: /Corte/ }))
    await fireEvent.press(await screen.findByRole('radio', { name: 'Ana Silva' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Agendar horário' }))

    expect(await screen.findByText('Corte · 30 min')).toBeOnTheScreen()
    expect(screen.getByText('Profissional: Ana Silva')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/horarios')
    expect(rotas.getSearchParams()).toMatchObject({
      estabelecimentoId: 'est-1',
      servicoId: 'serv-1',
      profissionalId: 'prof-1',
      servicoNome: 'Corte',
      profissionalNome: 'Ana Silva',
      duracao: '30',
    })
    expect(testRouter.canGoBack()).toBe(true)
  })

  it('volta da escolha de horários com o serviço e o profissional ainda escolhidos', async () => {
    const rotas = await abrir()

    await fireEvent.press(await screen.findByRole('radio', { name: /Corte/ }))
    await fireEvent.press(await screen.findByRole('radio', { name: 'Ana Silva' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Agendar horário' }))
    await screen.findByText('Corte · 30 min')

    await act(async () => testRouter.back())

    expect(rotas.getPathname()).toBe('/cliente/estabelecimento/est-1')
    expect(await screen.findByRole('radio', { name: /Corte/ })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Ana Silva' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Agendar horário' })).toBeEnabled()
  })

  it('mostra "Detalhes" no cabeçalho durante a carga e o nome do estabelecimento depois', async () => {
    let responder: (valor: Awaited<ReturnType<typeof buscarEstabelecimento>>) => void = () => undefined
    buscarEstabelecimentoMock.mockReturnValueOnce(new Promise((resolver) => { responder = resolver }))

    await abrir()

    expect(screen.getByText('Carregando detalhes…')).toBeOnTheScreen()
    expect(tituloDaPilha()).toBe('Detalhes')

    await act(async () => responder({ id: 'est-1', nome: 'Salão Cabelo & Cia', endereco: 'Av. Afonso Pena, 1500' }))

    await waitFor(() => expect(tituloDaPilha()).toBe('Salão Cabelo & Cia'))
  })

  it('mantém "Detalhes" no cabeçalho quando a carga falha', async () => {
    buscarEstabelecimentoMock.mockRejectedValueOnce(new Error('falha'))

    await abrir()

    expect(await screen.findByText('Não foi possível carregar os detalhes do estabelecimento.')).toBeOnTheScreen()
    expect(tituloDaPilha()).toBe('Detalhes')
  })

  it.each([
    ['o estabelecimento', () => buscarEstabelecimentoMock.mockRejectedValueOnce(new Error('falha'))],
    ['os serviços', () => listarServicosMock.mockRejectedValueOnce(new Error('falha'))],
    ['os profissionais', () => listarProfissionaisMock.mockRejectedValueOnce(new Error('falha'))],
  ])('mostra o erro com "Tentar novamente" quando falha ao carregar %s', async (_, falhar) => {
    falhar()

    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar os detalhes do estabelecimento.')
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeOnTheScreen()
    expect(screen.queryByRole('radio', { name: /Corte/ })).not.toBeOnTheScreen()
  })

  it('troca o erro pelo indicador e consulta tudo de novo ao tentar novamente', async () => {
    buscarEstabelecimentoMock.mockRejectedValueOnce(new Error('falha'))
    await abrir()
    await screen.findByRole('button', { name: 'Tentar novamente' })
    buscarEstabelecimentoMock.mockReturnValueOnce(new Promise(() => undefined))

    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(screen.getByText('Carregando detalhes…')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).not.toBeOnTheScreen()
    expect(buscarEstabelecimentoMock).toHaveBeenCalledTimes(2)
    expect(listarServicosMock).toHaveBeenCalledTimes(2)
    expect(listarProfissionaisMock).toHaveBeenCalledTimes(2)
    expect(buscarEstabelecimentoMock).toHaveBeenLastCalledWith('est-1')
  })

  it('mostra os detalhes quando a nova tentativa dá certo', async () => {
    listarServicosMock.mockRejectedValueOnce(new Error('falha'))
    await abrir()

    await fireEvent.press(await screen.findByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByRole('radio', { name: /Corte/ })).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    expect(screen.queryByText('Carregando detalhes…')).not.toBeOnTheScreen()
  })

  it('volta a mostrar o erro com "Tentar novamente" quando a nova tentativa também falha', async () => {
    buscarEstabelecimentoMock.mockRejectedValueOnce(new Error('falha')).mockRejectedValueOnce(new Error('falha'))
    await abrir()

    await fireEvent.press(await screen.findByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar os detalhes do estabelecimento.')
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeOnTheScreen()
    expect(screen.queryByText('Carregando detalhes…')).not.toBeOnTheScreen()
    expect(buscarEstabelecimentoMock).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['ninguém presta o serviço', [profissional('prof-1', 'Ana', ['serv-1'])]],
    ['quem presta não tem horário', [profissional('prof-1', 'Ana', ['serv-1']), profissional('prof-2', 'Bruno', ['serv-2'], false)]],
  ])('mostra esmaecido e sem toque o serviço indisponível quando %s', async (_, lista) => {
    listarServicosMock.mockResolvedValue([
      { id: 'serv-1', nome: 'Corte', preco: 8000, duracao: 30 },
      { id: 'serv-2', nome: 'Escova', preco: 5000, duracao: 40 },
    ])
    listarProfissionaisMock.mockResolvedValue(lista)

    await abrir()

    const escova = await screen.findByRole('radio', { name: /Escova/ })
    expect(escova).toBeDisabled()
    expect(escova).toHaveTextContent(/R\$\s50,00 · 40 min/)
    expect(escova).toHaveTextContent(/Indisponível no momento/)
    expect(screen.getByRole('radio', { name: /Corte/ })).toBeEnabled()

    await fireEvent.press(escova)

    expect(escova).not.toBeChecked()
    expect(screen.queryByText('Escolha um profissional')).not.toBeOnTheScreen()
    expect(screen.getByText('Escolha um serviço para ver os profissionais disponíveis.')).toBeOnTheScreen()
    expect(screen.queryByText('Nenhum profissional disponível para este serviço.')).not.toBeOnTheScreen()
  })

  it.each([
    ['sem serviços', [], [profissional('prof-1', 'Ana', ['serv-1'])]],
    ['com todos os serviços indisponíveis', [{ id: 'serv-1', nome: 'Corte', preco: 8000, duracao: 30 }], [profissional('prof-1', 'Ana', ['serv-1'], false)]],
  ])('mostra o estado vazio, sem lista, dica nem botão, %s', async (_, servicos, lista) => {
    listarServicosMock.mockResolvedValue(servicos)
    listarProfissionaisMock.mockResolvedValue(lista)

    await abrir()

    expect(await screen.findByText('Nenhum serviço disponível no momento')).toBeOnTheScreen()
    expect(screen.getByText('Este estabelecimento ainda não tem horários para agendamento.')).toBeOnTheScreen()
    expect(screen.queryByText('Escolha um serviço')).not.toBeOnTheScreen()
    expect(screen.queryByText('Escolha um serviço para ver os profissionais disponíveis.')).not.toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Agendar horário' })).not.toBeOnTheScreen()
  })

  it('esconde o profissional sem horário quando outro atende o serviço', async () => {
    listarProfissionaisMock.mockResolvedValue([
      profissional('prof-1', 'Ana', ['serv-1']),
      profissional('prof-2', 'Bruno', ['serv-1'], false),
    ])

    await abrir()
    await fireEvent.press(await screen.findByRole('radio', { name: /Corte/ }))

    expect(await screen.findByRole('radio', { name: 'Ana Silva' })).toBeOnTheScreen()
    expect(screen.queryByRole('radio', { name: 'Bruno Silva' })).not.toBeOnTheScreen()
  })

  it('mantém o profissional ao trocar para um serviço que ele também presta e limpa quando não presta', async () => {
    listarServicosMock.mockResolvedValue([
      { id: 'serv-1', nome: 'Corte', preco: 8000, duracao: 30 },
      { id: 'serv-2', nome: 'Escova', preco: 5000, duracao: 40 },
      { id: 'serv-3', nome: 'Barba', preco: 4000, duracao: 20 },
    ])
    listarProfissionaisMock.mockResolvedValue([
      profissional('prof-1', 'Ana', ['serv-1', 'serv-2']),
      profissional('prof-2', 'Bruno', ['serv-3']),
    ])

    await abrir()
    await fireEvent.press(await screen.findByRole('radio', { name: /Corte/ }))
    await fireEvent.press(await screen.findByRole('radio', { name: 'Ana Silva' }))

    await fireEvent.press(screen.getByRole('radio', { name: /Escova/ }))

    expect(await screen.findByRole('radio', { name: 'Ana Silva' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Agendar horário' })).toBeEnabled()

    await fireEvent.press(screen.getByRole('radio', { name: /Barba/ }))

    expect(await screen.findByRole('radio', { name: 'Bruno Silva' })).not.toBeChecked()
    expect(screen.queryByRole('radio', { name: 'Ana Silva' })).not.toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Agendar horário' })).toBeDisabled()
  })

  it('mostra a descrição no topo e não repete o nome do estabelecimento no corpo', async () => {
    await abrir()

    expect(await screen.findByText('Corte e tratamento de cabelo')).toBeOnTheScreen()
    await waitFor(() => expect(tituloDaPilha()).toBe('Salão Cabelo & Cia'))
    expect(screen.queryByText('Salão Cabelo & Cia')).not.toBeOnTheScreen()
  })

  it('mostra o endereço, o horário de funcionamento e o telefone no cartão', async () => {
    await abrir()

    expect(await screen.findByLabelText('Endereço: Av. Afonso Pena, 1500')).toBeOnTheScreen()
    expect(screen.getByLabelText('Horário de funcionamento: 09:00 às 18:00')).toBeOnTheScreen()
    expect(screen.getByLabelText('Telefone: (31) 99999-0000')).toBeOnTheScreen()
  })

  it('formata o telefone fixo', async () => {
    buscarEstabelecimentoMock.mockResolvedValue({
      id: 'est-1',
      nome: 'Salão Cabelo & Cia',
      endereco: 'Av. Afonso Pena, 1500',
      telefone: '3133334444',
    })

    await abrir()

    expect(await screen.findByLabelText('Telefone: (31) 3333-4444')).toBeOnTheScreen()
  })

  it('esconde a linha do horário sem horário cadastrado', async () => {
    buscarEstabelecimentoMock.mockResolvedValue({
      id: 'est-1',
      nome: 'Salão Cabelo & Cia',
      endereco: 'Av. Afonso Pena, 1500',
      telefone: '31999990000',
      horarioAbertura: null,
      horarioFechamento: null,
    })

    await abrir()

    expect(await screen.findByLabelText('Endereço: Av. Afonso Pena, 1500')).toBeOnTheScreen()
    expect(screen.queryByLabelText(/^Horário de funcionamento/)).not.toBeOnTheScreen()
  })

  it('abre normalmente um estabelecimento com descrição vazia', async () => {
    buscarEstabelecimentoMock.mockResolvedValue({
      id: 'est-1',
      nome: 'Salão Cabelo & Cia',
      endereco: 'Av. Afonso Pena, 1500',
      descricao: '',
    })

    await abrir()

    expect(await screen.findByLabelText('Endereço: Av. Afonso Pena, 1500')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: /Corte/ })).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('atualiza ao puxar a tela sem esconder o conteúdo', async () => {
    await abrir()
    await screen.findByText('Corte e tratamento de cabelo')
    buscarEstabelecimentoMock.mockReturnValueOnce(new Promise(() => undefined))

    await puxarParaAtualizar()

    expect(atualizando()).toBe(true)
    expect(screen.getByText('Corte e tratamento de cabelo')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: /Corte/ })).toBeOnTheScreen()
    expect(screen.queryByText('Carregando detalhes…')).not.toBeOnTheScreen()
    expect(buscarEstabelecimentoMock).toHaveBeenCalledTimes(2)
    expect(listarServicosMock).toHaveBeenCalledTimes(2)
    expect(listarProfissionaisMock).toHaveBeenCalledTimes(2)
  })

  it('mostra os dados novos depois de atualizar', async () => {
    await abrir()
    await screen.findByLabelText('Telefone: (31) 99999-0000')
    buscarEstabelecimentoMock.mockResolvedValueOnce({
      id: 'est-1',
      nome: 'Salão Cabelo & Cia',
      endereco: 'Av. Afonso Pena, 1500',
      telefone: '3133334444',
    })
    listarServicosMock.mockResolvedValueOnce([
      { id: 'serv-1', nome: 'Corte', preco: 8000, duracao: 30 },
      { id: 'serv-4', nome: 'Hidratação', preco: 9000, duracao: 50 },
    ])
    listarProfissionaisMock.mockResolvedValueOnce([profissional('prof-1', 'Ana', ['serv-1', 'serv-4'])])

    await puxarParaAtualizar()

    expect(await screen.findByLabelText('Telefone: (31) 3333-4444')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: /Hidratação/ })).toBeOnTheScreen()
    expect(atualizando()).toBe(false)
  })

  it('mantém os dados e mostra o alerta quando a atualização falha, e esconde o alerta na próxima que dá certo', async () => {
    await abrir()
    await screen.findByText('Corte e tratamento de cabelo')
    listarServicosMock.mockRejectedValueOnce(new Error('falha'))

    await puxarParaAtualizar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível atualizar os detalhes do estabelecimento.')
    expect(screen.getByText('Corte e tratamento de cabelo')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: /Corte/ })).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).not.toBeOnTheScreen()
    expect(atualizando()).toBe(false)

    await puxarParaAtualizar()

    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeOnTheScreen())
    expect(screen.getByText('Corte e tratamento de cabelo')).toBeOnTheScreen()
  })

  describe('escolha depois de atualizar', () => {
    const servicos = [
      { id: 'serv-1', nome: 'Corte', preco: 8000, duracao: 30 },
      { id: 'serv-2', nome: 'Escova', preco: 5000, duracao: 40 },
    ]

    async function escolherCorteComAna() {
      listarServicosMock.mockResolvedValue(servicos)
      listarProfissionaisMock.mockResolvedValue([
        profissional('prof-1', 'Ana', ['serv-1', 'serv-2']),
        profissional('prof-2', 'Bruno', ['serv-1']),
      ])
      await abrir()
      await fireEvent.press(await screen.findByRole('radio', { name: /Corte/ }))
      await fireEvent.press(await screen.findByRole('radio', { name: 'Ana Silva' }))
    }

    it('mantém o serviço e o profissional quando continuam válidos', async () => {
      await escolherCorteComAna()

      await puxarParaAtualizar()

      await waitFor(() => expect(atualizando()).toBe(false))
      expect(screen.getByRole('radio', { name: /Corte/ })).toBeChecked()
      expect(screen.getByRole('radio', { name: 'Ana Silva' })).toBeChecked()
      expect(screen.getByRole('button', { name: 'Agendar horário' })).toBeEnabled()
    })

    it('desfaz só o profissional quando ele deixa de atender o serviço', async () => {
      await escolherCorteComAna()
      listarProfissionaisMock.mockResolvedValue([
        profissional('prof-1', 'Ana', ['serv-2']),
        profissional('prof-2', 'Bruno', ['serv-1']),
      ])

      await puxarParaAtualizar()

      await waitFor(() => expect(screen.queryByRole('radio', { name: 'Ana Silva' })).not.toBeOnTheScreen())
      expect(screen.getByRole('radio', { name: /Corte/ })).toBeChecked()
      expect(screen.getByRole('radio', { name: 'Bruno Silva' })).not.toBeChecked()
      expect(screen.getByRole('button', { name: 'Agendar horário' })).toBeDisabled()
    })

    it('desfaz o serviço e o profissional quando o serviço fica indisponível, sem voltar a marcá-los depois', async () => {
      await escolherCorteComAna()
      listarProfissionaisMock.mockResolvedValue([profissional('prof-1', 'Ana', ['serv-2'])])

      await puxarParaAtualizar()

      await waitFor(() => expect(screen.getByRole('radio', { name: /Corte/ })).toBeDisabled())
      expect(screen.getByRole('radio', { name: /Corte/ })).not.toBeChecked()
      expect(screen.getByText('Escolha um serviço para ver os profissionais disponíveis.')).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Agendar horário' })).toBeDisabled()

      listarProfissionaisMock.mockResolvedValue([profissional('prof-1', 'Ana', ['serv-1', 'serv-2'])])
      await puxarParaAtualizar()

      await waitFor(() => expect(screen.getByRole('radio', { name: /Corte/ })).toBeEnabled())
      expect(screen.getByRole('radio', { name: /Corte/ })).not.toBeChecked()
    })
  })

  it('tenta carregar de novo ao puxar a tela de erro', async () => {
    buscarEstabelecimentoMock.mockRejectedValueOnce(new Error('falha'))
    await abrir()
    await screen.findByRole('button', { name: 'Tentar novamente' })

    await puxarParaAtualizar()

    expect(await screen.findByText('Corte e tratamento de cabelo')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    expect(buscarEstabelecimentoMock).toHaveBeenCalledTimes(2)
  })

  describe('programa de fidelidade', () => {
    it('mostra o quadro do programa de fidelidade quando o estabelecimento participa', async () => {
      buscarEstabelecimentoMock.mockResolvedValue({
        id: 'est-1',
        nome: 'Salão Cabelo & Cia',
        endereco: 'Av. Afonso Pena, 1500',
        fidelidade: true,
      })
      await abrir()

      expect(await screen.findByText('Programa de fidelidade')).toBeOnTheScreen()
      expect(screen.getByText('Ganhe pontos a cada atendimento concluído e troque por prêmios.')).toBeOnTheScreen()
      expect(screen.getByTestId('selo-fidelidade', { includeHiddenElements: true })).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Ver prêmios' })).toBeOnTheScreen()
    })

    it('não mostra o quadro quando o estabelecimento não participa', async () => {
      await abrir()

      expect(await screen.findByText('Corte e tratamento de cabelo')).toBeOnTheScreen()
      expect(screen.queryByText('Programa de fidelidade')).not.toBeOnTheScreen()
      expect(screen.queryByRole('button', { name: 'Ver prêmios' })).not.toBeOnTheScreen()
    })

    it('abre os prêmios do estabelecimento em pilha ao tocar em "Ver prêmios"', async () => {
      buscarEstabelecimentoMock.mockResolvedValue({
        id: 'est-1',
        nome: 'Salão Cabelo & Cia',
        endereco: 'Av. Afonso Pena, 1500',
        fidelidade: true,
      })
      const rotas = await abrir()

      await fireEvent.press(await screen.findByRole('button', { name: 'Ver prêmios' }))

      expect(await screen.findByText('Tela de prêmios')).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/cliente/fidelidade/est-1')
      expect(rotas.getSearchParams()).toMatchObject({ id: 'est-1', nome: 'Salão Cabelo & Cia' })
      expect(testRouter.canGoBack()).toBe(true)
    })
  })
})
