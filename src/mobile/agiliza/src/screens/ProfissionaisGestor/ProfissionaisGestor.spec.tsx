import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library'
import { router, useLocalSearchParams } from 'expo-router'
import { Text } from 'react-native'
import Profissionais from '@/app/(logado)/gestor/profissionais'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import {
  buscarMeuEstabelecimento,
  listarServicos,
  type MeuEstabelecimento,
  type Servico,
} from '@/services/estabelecimentoService'
import {
  ProfissionalError,
  excluirProfissional,
  listarProfissionais,
  type ProfissionalDaLista,
} from '@/services/profissionaisService'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

jest.mock('@/services/estabelecimentoService', () => ({
  buscarMeuEstabelecimento: jest.fn(),
  listarServicos: jest.fn(),
}))

jest.mock('@/services/profissionaisService', () => {
  const real = jest.requireActual('@/services/profissionaisService')
  return { ...real, listarProfissionais: jest.fn(), excluirProfissional: jest.fn() }
})

const buscarEstabelecimentoMock = jest.mocked(buscarMeuEstabelecimento)
const listarServicosMock = jest.mocked(listarServicos)
const listarProfissionaisMock = jest.mocked(listarProfissionais)
const excluirProfissionalMock = jest.mocked(excluirProfissional)

const ERRO_CARGA = 'Não foi possível carregar os profissionais agora. Tente novamente em instantes.'
const AVISO_SEM_SERVICOS =
  'Cadastre um serviço antes de cadastrar um profissional. Cada profissional atende pelo menos um serviço do estabelecimento.'
const AVISO_SEM_HORARIOS =
  'Sem horários cadastrados. Enquanto não tiver horário, este profissional não aparece para os clientes.'
const SUBTITULO = 'Gerencie a equipe do seu estabelecimento.'
const VAZIO = 'Nenhum profissional cadastrado'
const CONVITE = 'Cadastre o primeiro profissional da sua equipe.'

const ESTABELECIMENTO: MeuEstabelecimento = { id: 'est-1', fidelidade: true }
const SERVICOS: Servico[] = [{ id: 'srv-1', nome: 'Corte feminino', preco: 8000 }]

const CARLA: ProfissionalDaLista = {
  id: 'prof-1',
  nome: 'Carla',
  sobrenome: 'Mendes',
  email: 'carla.mendes@email.com',
  foto: 'data:image/jpeg;base64,AAAA',
  servicos: [
    { id: 'srv-1', nome: 'Corte feminino' },
    { id: 'srv-2', nome: 'Escova' },
    { id: 'srv-3', nome: 'Coloração' },
    { id: 'srv-4', nome: 'Hidratação' },
    { id: 'srv-5', nome: 'Manicure' },
  ],
  temHorarios: true,
}
const RAFAEL: ProfissionalDaLista = {
  id: 'prof-2',
  nome: 'Rafael',
  sobrenome: 'Souza',
  email: 'rafael.souza@email.com',
  foto: null,
  servicos: [
    { id: 'srv-6', nome: 'Corte masculino' },
    { id: 'srv-7', nome: 'Barba' },
  ],
  temHorarios: false,
}

function responder({
  estabelecimento = ESTABELECIMENTO as MeuEstabelecimento | null,
  servicos = SERVICOS,
  profissionais = [CARLA, RAFAEL],
} = {}) {
  buscarEstabelecimentoMock.mockResolvedValue(estabelecimento)
  listarServicosMock.mockResolvedValue(servicos)
  listarProfissionaisMock.mockResolvedValue(profissionais)
}

function falhar() {
  buscarEstabelecimentoMock.mockRejectedValue(new Error('falhou'))
}

function EditarProfissionalFalso() {
  const { id, estabelecimentoId } = useLocalSearchParams<{ id: string; estabelecimentoId: string }>()
  return (
    <Text>
      Edição de {id} no estabelecimento {estabelecimentoId}
    </Text>
  )
}

function HorariosFalso() {
  const { id, nome } = useLocalSearchParams<{ id: string; nome: string }>()
  return (
    <Text>
      Horários de {id} ({nome})
    </Text>
  )
}

function NovoProfissionalFalso() {
  const { estabelecimentoId } = useLocalSearchParams<{ estabelecimentoId: string }>()
  return <Text>Formulário do estabelecimento {estabelecimentoId}</Text>
}

async function abrir() {
  return renderRouter(
    {
      'gestor/_layout': LayoutStacks,
      'gestor/(tabs)/_layout': () => <Text>Abas</Text>,
      'gestor/profissionais/index': Profissionais,
      'gestor/profissionais/novo': NovoProfissionalFalso,
      'gestor/profissionais/[id]': EditarProfissionalFalso,
      'gestor/profissionais/[id]/horarios': HorariosFalso,
      'gestor/premios/novo': () => <Text>Outra tela</Text>,
    },
    { initialUrl: '/gestor/profissionais' },
  )
}

async function abrirCarregado() {
  const rotas = await abrir()
  await screen.findByRole('button', { name: 'Cadastrar profissional' })
  return rotas
}

async function puxarParaAtualizar() {
  const lista = screen.getByTestId('lista-profissionais')
  await act(async () => {
    lista.props.refreshControl.props.onRefresh()
  })
}

function textosNaOrdem(padrao: RegExp) {
  return screen.getAllByText(padrao).map((elemento) => String(elemento.props.children))
}

function tituloDaPilha() {
  const cabecalhos = screen.container.queryAll((elemento) => elemento.type === 'RNSScreenStackHeaderConfig')
  return cabecalhos.at(-1)?.props.title
}

describe('ProfissionaisGestor', () => {
  beforeEach(() => {
    buscarEstabelecimentoMock.mockReset()
    listarServicosMock.mockReset()
    listarProfissionaisMock.mockReset()
    excluirProfissionalMock.mockReset()
  })

  it('mostra só o indicador de carregamento enquanto a primeira carga não termina', async () => {
    buscarEstabelecimentoMock.mockReturnValue(new Promise(() => {}))

    await abrir()

    expect(screen.getByLabelText('Carregando profissionais')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Cadastrar profissional' })).not.toBeOnTheScreen()
    expect(screen.queryByRole('summary')).not.toBeOnTheScreen()
    expect(screen.queryByText(SUBTITULO)).not.toBeOnTheScreen()
  })

  it('busca os profissionais e os serviços do estabelecimento do gestor', async () => {
    responder()

    await abrirCarregado()

    expect(listarProfissionaisMock).toHaveBeenCalledWith('est-1')
    expect(listarServicosMock).toHaveBeenCalledWith('est-1')
  })

  it('mostra os profissionais na ordem da API, com nome completo e e-mail', async () => {
    responder({ profissionais: [RAFAEL, CARLA] })

    await abrirCarregado()

    const nomes = screen.getAllByText(/^(Carla Mendes|Rafael Souza)$/).map((elemento) => elemento.props.children)
    expect(nomes).toEqual(['Rafael Souza', 'Carla Mendes'])
    expect(screen.getByText('carla.mendes@email.com')).toBeOnTheScreen()
    expect(screen.getByText('rafael.souza@email.com')).toBeOnTheScreen()
  })

  it('mostra a foto do profissional e o ícone de pessoa para quem não tem foto', async () => {
    responder()

    await abrirCarregado()

    expect(screen.getByLabelText('Foto de Carla Mendes')).toBeOnTheScreen()
    expect(screen.queryByLabelText('Foto de Rafael Souza')).not.toBeOnTheScreen()
    expect(screen.getAllByTestId('profissional-sem-foto')).toHaveLength(1)
  })

  it('mostra até 3 serviços e o +N com a quantidade dos demais', async () => {
    responder()

    await abrirCarregado()

    expect(screen.getByText('Corte feminino')).toBeOnTheScreen()
    expect(screen.getByText('Escova')).toBeOnTheScreen()
    expect(screen.getByText('Coloração')).toBeOnTheScreen()
    expect(screen.queryByText('Hidratação')).not.toBeOnTheScreen()
    expect(screen.queryByText('Manicure')).not.toBeOnTheScreen()
    expect(screen.getByLabelText('Mais 2 serviços')).toHaveTextContent('+2')
    expect(screen.getByText('Corte masculino')).toBeOnTheScreen()
    expect(screen.getByText('Barba')).toBeOnTheScreen()
    expect(screen.getAllByText(/^\+\d/)).toHaveLength(1)
  })

  it('avisa só no card do profissional sem horários', async () => {
    responder()

    await abrirCarregado()

    const avisos = screen.getAllByRole('summary')
    expect(avisos).toHaveLength(1)
    expect(avisos[0]).toHaveTextContent(AVISO_SEM_HORARIOS)
    expect(screen.getByTestId('icone-relogio', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('mostra Horários, Editar e Excluir em cada card, nessa ordem', async () => {
    responder()

    await abrirCarregado()

    expect(screen.getByRole('button', { name: 'Horários de Carla Mendes' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Horários de Rafael Souza' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Editar Carla Mendes' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Editar Rafael Souza' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Excluir Carla Mendes' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Excluir Rafael Souza' })).toBeOnTheScreen()
    expect(textosNaOrdem(/^(Horários|Editar|Excluir)$/)).toEqual([
      'Horários',
      'Editar',
      'Excluir',
      'Horários',
      'Editar',
      'Excluir',
    ])
  })

  it('mostra o subtítulo e Cadastrar profissional antes do primeiro card', async () => {
    responder()

    await abrirCarregado()

    expect(textosNaOrdem(/^(Gerencie a equipe do seu estabelecimento\.|Cadastrar profissional|Carla Mendes)$/)).toEqual([
      SUBTITULO,
      'Cadastrar profissional',
      'Carla Mendes',
    ])
    expect(screen.getByRole('button', { name: 'Cadastrar profissional' })).toBeEnabled()
  })

  it('mostra o estado vazio com o convite quando não há profissionais', async () => {
    responder({ profissionais: [] })

    await abrirCarregado()

    expect(screen.getByText(VAZIO)).toBeOnTheScreen()
    expect(screen.getByText(CONVITE)).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Cadastrar profissional' })).toBeEnabled()
  })

  it('desabilita Cadastrar profissional e avisa, sem link, quando não há serviços', async () => {
    responder({ servicos: [], profissionais: [CARLA] })

    await abrirCarregado()

    expect(screen.getByRole('button', { name: 'Cadastrar profissional' })).toBeDisabled()
    expect(screen.getByRole('summary')).toHaveTextContent(AVISO_SEM_SERVICOS)
    expect(screen.queryByText(/Ir para Serviços/)).not.toBeOnTheScreen()
  })

  it('mostra o estado vazio sem o convite quando não há serviços nem profissionais', async () => {
    responder({ servicos: [], profissionais: [] })

    await abrirCarregado()

    expect(screen.getByText(VAZIO)).toBeOnTheScreen()
    expect(screen.queryByText(CONVITE)).not.toBeOnTheScreen()
  })

  it('mostra só a mensagem quando o gestor não tem estabelecimento', async () => {
    responder({ estabelecimento: null })

    await abrir()

    expect(await screen.findByText('Você ainda não possui um estabelecimento cadastrado.')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Cadastrar profissional' })).not.toBeOnTheScreen()
    expect(screen.queryByTestId('lista-profissionais')).not.toBeOnTheScreen()
  })

  it('recarrega os profissionais e os serviços ao puxar a lista', async () => {
    responder()
    await abrirCarregado()
    responder({ servicos: [], profissionais: [RAFAEL] })

    await puxarParaAtualizar()

    expect(await screen.findByText(AVISO_SEM_SERVICOS)).toBeOnTheScreen()
    expect(screen.queryByText('Carla Mendes')).not.toBeOnTheScreen()
    expect(listarProfissionaisMock).toHaveBeenCalledTimes(2)
    expect(listarServicosMock).toHaveBeenCalledTimes(2)
  })

  it('recarrega quando a tela volta a ganhar foco', async () => {
    responder()
    await abrirCarregado()
    responder({ profissionais: [RAFAEL] })

    await act(async () => router.push('/gestor/premios/novo'))
    await screen.findByText('Outra tela')
    await act(async () => router.back())

    await screen.findByRole('button', { name: 'Cadastrar profissional' })
    await screen.findByText('Rafael Souza')
    expect(screen.queryByText('Carla Mendes')).not.toBeOnTheScreen()
    expect(listarProfissionaisMock).toHaveBeenCalledTimes(2)
  })

  it('mostra o erro quando a carga falha e deixa tentar de novo puxando a lista', async () => {
    responder()
    await abrirCarregado()
    falhar()

    await puxarParaAtualizar()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.getByText('Carla Mendes')).toBeOnTheScreen()

    responder({ profissionais: [RAFAEL] })
    await puxarParaAtualizar()

    expect(await screen.findByText('Rafael Souza')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('desabilita Cadastrar profissional e não avisa sobre serviços quando a primeira carga falha', async () => {
    falhar()

    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.getByRole('button', { name: 'Cadastrar profissional' })).toBeDisabled()
    expect(screen.queryByText(AVISO_SEM_SERVICOS)).not.toBeOnTheScreen()
    expect(screen.queryByText(VAZIO)).not.toBeOnTheScreen()
    expect(textosNaOrdem(/^(Gerencie a equipe do seu estabelecimento\.|Não foi possível.*|Cadastrar profissional)$/)).toEqual([
      SUBTITULO,
      ERRO_CARGA,
      'Cadastrar profissional',
    ])
  })

  it('apaga o erro ao sair da tela e voltar', async () => {
    falhar()
    await abrir()
    await screen.findByRole('alert')
    buscarEstabelecimentoMock.mockReturnValue(new Promise(() => {}))

    await act(async () => router.push('/gestor/premios/novo'))
    await screen.findByText('Outra tela')
    await act(async () => router.back())

    await screen.findByRole('button', { name: 'Cadastrar profissional' })
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('apaga o erro ao puxar a lista', async () => {
    falhar()
    await abrir()
    await screen.findByRole('alert')
    buscarEstabelecimentoMock.mockReturnValue(new Promise(() => {}))

    await puxarParaAtualizar()

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('mostra o título Profissionais no cabeçalho', async () => {
    responder()

    await abrirCarregado()

    expect(tituloDaPilha()).toBe('Profissionais')
  })

  describe('cadastro', () => {
    const AVISO = 'Profissional Carla Mendes cadastrado com sucesso.'

    async function voltarDoCadastroComAviso() {
      responder()
      const rotas = await abrirCarregado()
      await act(async () => router.push({ pathname: '/gestor/profissionais/novo', params: { estabelecimentoId: 'est-1' } }))
      await screen.findByText('Formulário do estabelecimento est-1')
      await act(async () => router.dismissTo({ pathname: '/gestor/profissionais', params: { aviso: AVISO } }))
      await screen.findByText(AVISO)
      return rotas
    }

    it('abre o formulário com o estabelecimento do gestor ao tocar Cadastrar profissional', async () => {
      responder()
      const rotas = await abrirCarregado()

      await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar profissional' }))

      expect(await screen.findByText('Formulário do estabelecimento est-1')).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/profissionais/novo')
    })

    it('mostra o aviso recebido como mensagem de sucesso e o tira do endereço', async () => {
      const rotas = await voltarDoCadastroComAviso()

      expect(screen.getByRole('summary', { name: AVISO })).toBeOnTheScreen()
      expect(rotas.getSearchParams()).toEqual({})
    })

    it('tira o aviso ao sair da tela e voltar', async () => {
      await voltarDoCadastroComAviso()

      await act(async () => router.push('/gestor/premios/novo'))
      await screen.findByText('Outra tela')
      await act(async () => router.back())

      await screen.findByRole('button', { name: 'Cadastrar profissional' })
      expect(screen.queryByText(AVISO)).not.toBeOnTheScreen()
    })

    it('tira o aviso ao puxar a lista', async () => {
      await voltarDoCadastroComAviso()

      await puxarParaAtualizar()

      expect(screen.queryByText(AVISO)).not.toBeOnTheScreen()
    })
  })

  describe('horários', () => {
    it('abre os horários do profissional com o id e o nome ao tocar Horários', async () => {
      responder()
      const rotas = await abrirCarregado()

      await fireEvent.press(screen.getByRole('button', { name: 'Horários de Rafael Souza' }))

      expect(await screen.findByText('Horários de prof-2 (Rafael Souza)')).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/profissionais/prof-2/horarios')
    })

    it('atualiza o aviso de sem horários ao voltar dos horários', async () => {
      responder()
      await abrirCarregado()
      expect(screen.getByRole('summary', { name: AVISO_SEM_HORARIOS })).toBeOnTheScreen()
      await fireEvent.press(screen.getByRole('button', { name: 'Horários de Rafael Souza' }))
      await screen.findByText('Horários de prof-2 (Rafael Souza)')
      responder({ profissionais: [CARLA, { ...RAFAEL, temHorarios: true }] })

      await act(async () => router.back())

      await screen.findByRole('button', { name: 'Horários de Rafael Souza' })
      expect(screen.queryByRole('summary', { name: AVISO_SEM_HORARIOS })).not.toBeOnTheScreen()
    })
  })

  describe('edição', () => {
    const AVISO_EDICAO = 'Profissional Rafael Souza atualizado com sucesso.'

    it('abre a edição do profissional com o estabelecimento do gestor ao tocar Editar', async () => {
      responder()
      const rotas = await abrirCarregado()

      await fireEvent.press(screen.getByRole('button', { name: 'Editar Rafael Souza' }))

      expect(await screen.findByText('Edição de prof-2 no estabelecimento est-1')).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/profissionais/prof-2')
    })

    it('mostra o aviso recebido da edição como mensagem de sucesso', async () => {
      responder()
      await abrirCarregado()
      await fireEvent.press(screen.getByRole('button', { name: 'Editar Rafael Souza' }))
      await screen.findByText('Edição de prof-2 no estabelecimento est-1')

      await act(async () => router.dismissTo({ pathname: '/gestor/profissionais', params: { aviso: AVISO_EDICAO } }))

      expect(await screen.findByRole('summary', { name: AVISO_EDICAO })).toBeOnTheScreen()
    })
  })
  describe('exclusão', () => {
    const TITULO = 'Excluir profissional?'
    const DESCRICAO = 'O profissional perde o acesso ao sistema e deixa de aparecer na lista. O histórico de atendimentos é mantido.'
    const SUCESSO = 'Profissional Carla Mendes excluído com sucesso.'
    const RECUSA =
      'O profissional tem agendamentos pendentes ou confirmados. Cancele ou conclua esses agendamentos antes de excluir.'

    async function pedirExclusaoDaCarla() {
      await fireEvent.press(screen.getByRole('button', { name: 'Excluir Carla Mendes' }))
    }

    async function confirmar() {
      await fireEvent.press(screen.getByRole('button', { name: 'Excluir profissional' }))
    }

    it('abre a confirmação com o nome e o e-mail do profissional', async () => {
      responder()
      await abrirCarregado()

      await pedirExclusaoDaCarla()

      expect(screen.getByRole('header', { name: TITULO })).toBeOnTheScreen()
      expect(screen.getByText(DESCRICAO)).toBeOnTheScreen()
      expect(textosNaOrdem(/^(Nome|E-mail)$/)).toEqual(['Nome', 'E-mail'])
      expect(screen.getAllByText('Carla Mendes')).toHaveLength(2)
      expect(screen.getAllByText('carla.mendes@email.com')).toHaveLength(2)
      expect(screen.queryByText('Serviços')).not.toBeOnTheScreen()
      expect(textosNaOrdem(/^(Excluir profissional|Cancelar)$/)).toEqual(['Excluir profissional', 'Cancelar'])
    })

    it('fecha sem excluir ao tocar Cancelar', async () => {
      responder()
      await abrirCarregado()
      await pedirExclusaoDaCarla()

      await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))

      expect(screen.queryByText(TITULO)).not.toBeOnTheScreen()
      expect(screen.getByText('Carla Mendes')).toBeOnTheScreen()
      expect(excluirProfissionalMock).not.toHaveBeenCalled()
    })

    it('fecha sem excluir quando o painel é dispensado', async () => {
      responder()
      await abrirCarregado()
      await pedirExclusaoDaCarla()

      await fireEvent.press(screen.getByRole('button', { name: 'Fechar painel' }))

      expect(screen.queryByText(TITULO)).not.toBeOnTheScreen()
      expect(excluirProfissionalMock).not.toHaveBeenCalled()
    })

    it('mantém o painel aberto e bloqueado enquanto a exclusão não termina', async () => {
      responder()
      excluirProfissionalMock.mockReturnValue(new Promise(() => {}))
      await abrirCarregado()
      await pedirExclusaoDaCarla()

      await act(async () => {
        fireEvent.press(screen.getByRole('button', { name: 'Excluir profissional' }))
      })

      const excluindo = screen.getByRole('button', { name: 'Excluindo…' })
      expect(excluindo).toBeDisabled()
      expect(excluindo).toBeBusy()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Fechar painel' })).toBeDisabled()
      expect(screen.getByText(TITULO)).toBeOnTheScreen()
      expect(excluirProfissionalMock).toHaveBeenCalledWith('est-1', 'prof-1')
    })

    it('tira o profissional da lista e mostra a mensagem de sucesso depois de excluir', async () => {
      responder()
      excluirProfissionalMock.mockResolvedValue()
      await abrirCarregado()
      await pedirExclusaoDaCarla()

      await confirmar()

      expect(await screen.findByRole('summary', { name: SUCESSO })).toBeOnTheScreen()
      expect(screen.queryByText('Carla Mendes')).not.toBeOnTheScreen()
      expect(screen.getByText('Rafael Souza')).toBeOnTheScreen()
      expect(screen.queryByText(TITULO)).not.toBeOnTheScreen()
      expect(listarProfissionaisMock).toHaveBeenCalledTimes(1)
    })

    it('mostra o estado vazio ao excluir o último profissional', async () => {
      responder({ profissionais: [CARLA] })
      excluirProfissionalMock.mockResolvedValue()
      await abrirCarregado()
      await pedirExclusaoDaCarla()

      await confirmar()

      expect(await screen.findByText(VAZIO)).toBeOnTheScreen()
      expect(screen.getByText(CONVITE)).toBeOnTheScreen()
    })

    it('fecha o painel, mantém o profissional e mostra a mensagem da API quando a exclusão é recusada', async () => {
      responder()
      excluirProfissionalMock.mockRejectedValue(new ProfissionalError(RECUSA))
      await abrirCarregado()
      await pedirExclusaoDaCarla()

      await confirmar()

      expect(await screen.findByRole('alert')).toHaveTextContent(RECUSA)
      expect(screen.getByText('Carla Mendes')).toBeOnTheScreen()
      expect(screen.queryByText(TITULO)).not.toBeOnTheScreen()
    })

    it.each([
      'Profissional não encontrado.',
      'Você não tem permissão para acessar este profissional.',
      'Não foi possível excluir o profissional. Verifique sua conexão e tente novamente.',
      'Não foi possível excluir o profissional agora. Tente novamente em instantes.',
    ])('fecha o painel e mostra "%s" no alerta da lista', async (mensagem) => {
      responder()
      excluirProfissionalMock.mockRejectedValue(new ProfissionalError(mensagem))
      await abrirCarregado()
      await pedirExclusaoDaCarla()

      await confirmar()

      expect(await screen.findByRole('alert')).toHaveTextContent(mensagem)
      expect(screen.queryByText(TITULO)).not.toBeOnTheScreen()
    })

    it('mostra o erro inesperado quando a falha não vem do serviço', async () => {
      responder()
      excluirProfissionalMock.mockRejectedValue(new Error('falhou'))
      await abrirCarregado()
      await pedirExclusaoDaCarla()

      await confirmar()

      expect(await screen.findByRole('alert')).toHaveTextContent('Ocorreu um erro inesperado. Tente novamente.')
    })

    it('tira a mensagem anterior ao confirmar uma nova exclusão', async () => {
      responder()
      excluirProfissionalMock.mockRejectedValueOnce(new ProfissionalError(RECUSA))
      await abrirCarregado()
      await pedirExclusaoDaCarla()
      await confirmar()
      await screen.findByRole('alert')
      excluirProfissionalMock.mockReturnValue(new Promise(() => {}))
      await pedirExclusaoDaCarla()

      await act(async () => {
        fireEvent.press(screen.getByRole('button', { name: 'Excluir profissional' }))
      })

      expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    })

    it('tira a mensagem de sucesso ao puxar a lista', async () => {
      responder()
      excluirProfissionalMock.mockResolvedValue()
      await abrirCarregado()
      await pedirExclusaoDaCarla()
      await confirmar()
      await screen.findByText(SUCESSO)

      await puxarParaAtualizar()

      expect(screen.queryByText(SUCESSO)).not.toBeOnTheScreen()
    })

    it('tira a mensagem de sucesso ao sair da tela e voltar', async () => {
      responder()
      excluirProfissionalMock.mockResolvedValue()
      await abrirCarregado()
      await pedirExclusaoDaCarla()
      await confirmar()
      await screen.findByText(SUCESSO)

      await act(async () => router.push('/gestor/premios/novo'))
      await screen.findByText('Outra tela')
      await act(async () => router.back())

      await screen.findByRole('button', { name: 'Cadastrar profissional' })
      expect(screen.queryByText(SUCESSO)).not.toBeOnTheScreen()
    })
  })
})
