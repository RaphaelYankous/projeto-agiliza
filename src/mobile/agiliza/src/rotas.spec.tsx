import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library'
import * as SplashScreen from 'expo-splash-screen'
import { AppState, type AppStateStatus } from 'react-native'
import { api } from '@/services/api'
import { consultarMinhaAgenda } from '@/services/agendaProfissionalService'
import { STATUS_AGENDAMENTO, listarMeusAgendamentos } from '@/services/agendamentosService'
import { lerToken, removerToken, salvarToken } from '@/services/armazenamentoToken'
import { LoginError, entrar } from '@/services/authService'
import { listarMinhasAvaliacoes } from '@/services/avaliacoesService'
import { cadastrarUsuario } from '@/services/cadastroService'
import { listarDisponibilidades, listarMinhasDisponibilidades } from '@/services/disponibilidadesService'
import { buscarMeuEstabelecimento, listarServicos } from '@/services/estabelecimentoService'
import { listarMeusPontos, listarPremiosDoEstabelecimento } from '@/services/fidelidadeService'
import { listarFotosGaleria } from '@/services/galeriaService'
import {
  buscarMeusDados,
  consultarFoto,
  consultarPerfil as consultarPerfilCliente,
} from '@/services/perfilClienteService'
import { consultarFotoPerfil, consultarPerfilGestor } from '@/services/perfilGestorService'
import { buscarMeuFuncionamento, consultarAvaliacoes, consultarPerfil } from '@/services/perfilProfissionalService'
import { listarPremios } from '@/services/premiosService'
import { buscarProfissional, listarProfissionais } from '@/services/profissionaisService'
import { listarServicos as listarServicosDoCatalogo } from '@/services/servicosService'
import { respondendo } from '@/testes/api'
import { criarToken, tokenDoPerfil } from '@/testes/token'
import { AVALIACOES_PROFISSIONAL, PERFIL_PROFISSIONAL } from '@/testes/perfilProfissional'

jest.mock('@/services/authService', () => {
  const real = jest.requireActual('@/services/authService')
  return { ...real, entrar: jest.fn() }
})

jest.mock('@/services/agendamentosService', () => {
  const real = jest.requireActual('@/services/agendamentosService')
  return { ...real, listarMeusAgendamentos: jest.fn() }
})

jest.mock('@/services/agendaProfissionalService', () => {
  const real = jest.requireActual('@/services/agendaProfissionalService')
  return { ...real, consultarMinhaAgenda: jest.fn() }
})

jest.mock('@/services/avaliacoesService', () => {
  const real = jest.requireActual('@/services/avaliacoesService')
  return { ...real, listarMinhasAvaliacoes: jest.fn() }
})

jest.mock('@/services/cadastroService', () => {
  const real = jest.requireActual('@/services/cadastroService')
  return { ...real, cadastrarUsuario: jest.fn() }
})

jest.mock('@/services/estabelecimentoService', () => ({
  buscarEstabelecimentos: jest.fn(() => Promise.resolve([])),
  buscarMeuEstabelecimento: jest.fn(),
  listarServicos: jest.fn(),
}))

jest.mock('@/services/galeriaService', () => {
  const real = jest.requireActual('@/services/galeriaService')
  return { ...real, listarFotosGaleria: jest.fn() }
})

jest.mock('@/services/fidelidadeService', () => ({
  listarMeusPontos: jest.fn(),
  listarPremiosDoEstabelecimento: jest.fn(),
}))

jest.mock('@/services/premiosService', () => ({
  listarPremios: jest.fn(),
}))

jest.mock('@/services/profissionaisService', () => ({
  listarProfissionais: jest.fn(),
  buscarProfissional: jest.fn(),
}))

jest.mock('@/services/servicosService', () => {
  const real = jest.requireActual('@/services/servicosService')
  return { ...real, listarServicos: jest.fn() }
})

jest.mock('@/services/disponibilidadesService', () => ({
  listarDisponibilidades: jest.fn(),
  listarMinhasDisponibilidades: jest.fn(),
}))

jest.mock('@/services/perfilClienteService', () => {
  const real = jest.requireActual('@/services/perfilClienteService')
  return { ...real, consultarPerfil: jest.fn(), consultarFoto: jest.fn(), buscarMeusDados: jest.fn() }
})

jest.mock('@/services/perfilGestorService', () => ({
  consultarPerfilGestor: jest.fn(),
  consultarFotoPerfil: jest.fn(),
}))

jest.mock('@/services/perfilProfissionalService', () => ({
  buscarMeuFuncionamento: jest.fn(),
  consultarPerfil: jest.fn(),
  consultarAvaliacoes: jest.fn(),
}))

jest.mock('@/services/armazenamentoToken', () => ({
  lerToken: jest.fn(),
  salvarToken: jest.fn(),
  removerToken: jest.fn(),
}))

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve(true)),
  hideAsync: jest.fn(() => Promise.resolve()),
}))

const entrarMock = jest.mocked(entrar)
const lerTokenMock = jest.mocked(lerToken)
const hideAsyncMock = jest.mocked(SplashScreen.hideAsync)
const cadastrarMock = jest.mocked(cadastrarUsuario)
const buscarEstabelecimentoMock = jest.mocked(buscarMeuEstabelecimento)
const ABA_INICIAL: Record<string, string> = {
  cliente: '/cliente/inicio',
  profissional: '/profissional/agenda',
  gestor: '/gestor/painel',
}
const PERFIL_CLIENTE = { id: 'cli-1', nome: 'Ana', sobrenome: 'Souza', email: 'ana@exemplo.com' }
const DADOS_CLIENTE = { ...PERFIL_CLIENTE, cpf: '52998224725', telefone: '31988881001' }
const PERFIL_GESTOR = {
  id: 'ges-1',
  nome: 'Bruno',
  sobrenome: 'Lima',
  email: 'bruno@exemplo.com',
  cpf: '52998224725',
  telefone: '31988881002',
}
const AVISO_SESSAO_EXPIRADA = 'Sua sessão expirou. Entre novamente.'
const AVISO_CONTA_CRIADA = 'Conta criada com sucesso! Entre com seu e-mail e senha.'

let tokenGuardado: string | null = null

async function fazerLogin() {
  await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
  await fireEvent.changeText(screen.getByLabelText('Senha'), 'segredo1')
  await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))
  await screen.findByRole('heading', { name: /^(Início|Buscar|Painel|Disponibilidade|Minha agenda)$/ })
}

async function sairPeloPerfil() {
  await fireEvent.press(screen.getByLabelText(/^Perfil, tab, /))
  await fireEvent.press(await screen.findByRole('button', { name: 'Sair' }))
}

async function abrirCadastro() {
  await fireEvent.press(screen.getByRole('link', { name: 'Criar conta' }))
  await screen.findByRole('header', { name: 'Criar conta' })
}

async function voltarParaEntrar() {
  await fireEvent.press(screen.getByRole('link', { name: 'Realizar login' }))
  await screen.findByRole('header', { name: 'Entrar' })
}

async function criarConta() {
  const valores: Record<string, string> = {
    Nome: 'Ana',
    Sobrenome: 'Souza',
    'E-mail': 'ana@exemplo.com',
    CPF: '52998224725',
    Telefone: '31988881001',
    Senha: 'segredo1',
    'Confirmar senha': 'segredo1',
  }
  for (const [rotulo, valor] of Object.entries(valores)) {
    await fireEvent.changeText(screen.getByLabelText(rotulo), valor)
  }
  await fireEvent.press(screen.getByRole('button', { name: 'Criar conta' }))
  await screen.findByRole('header', { name: 'Entrar' })
}

async function abrirApp(initialUrl = '/') {
  const rotas = await renderRouter('./src/app', { initialUrl })
  await screen.findByRole(/^(header|heading)$/, { name: /Entrar|Início|Buscar|Perfil|Painel|Fidelidade|Disponibilidade|Minha agenda|Criar conta/ })
  return rotas
}

async function voltarAoApp() {
  const chamadas = jest.mocked(AppState.addEventListener).mock.calls
  const ouvintes = chamadas.filter(([evento]) => evento === 'change').map(([, ouvinte]) => ouvinte)
  await act(async () => {
    ouvintes.forEach((ouvinte) => (ouvinte as (estado: AppStateStatus) => void)('active'))
  })
}

describe('rotas', () => {
  jest.setTimeout(15000)

  beforeEach(() => {
    entrarMock.mockReset()
    cadastrarMock.mockReset()
    cadastrarMock.mockResolvedValue()
    buscarEstabelecimentoMock.mockReset()
    buscarEstabelecimentoMock.mockResolvedValue({ id: 'est-1', fidelidade: true })
    jest.mocked(listarServicos).mockClear().mockResolvedValue([])
    jest.mocked(listarFotosGaleria).mockClear().mockResolvedValue([])
    jest.mocked(listarServicosDoCatalogo).mockClear().mockResolvedValue([])
    jest.mocked(listarPremios).mockResolvedValue([])
    jest.mocked(listarProfissionais).mockClear().mockResolvedValue([])
    jest.mocked(buscarProfissional).mockClear()
    jest.mocked(listarMinhasDisponibilidades).mockClear().mockResolvedValue([])
    jest.mocked(buscarMeuFuncionamento).mockResolvedValue(undefined)
    jest.mocked(consultarPerfil).mockResolvedValue(PERFIL_PROFISSIONAL)
    jest.mocked(consultarAvaliacoes).mockResolvedValue(AVALIACOES_PROFISSIONAL)
    jest.mocked(consultarPerfilCliente).mockClear().mockResolvedValue(PERFIL_CLIENTE)
    jest.mocked(consultarFoto).mockClear().mockResolvedValue(null)
    jest.mocked(buscarMeusDados).mockClear().mockResolvedValue(DADOS_CLIENTE)
    jest.mocked(consultarPerfilGestor).mockResolvedValue(PERFIL_GESTOR)
    jest.mocked(consultarFotoPerfil).mockResolvedValue(null)
    jest.mocked(listarMeusAgendamentos).mockClear().mockResolvedValue([])
    jest.mocked(consultarMinhaAgenda).mockReset().mockResolvedValue({
      data: '2026-11-24',
      disponibilidades: [],
      bloqueios: [],
      agendamentos: [],
    })
    jest.mocked(listarMinhasAvaliacoes).mockClear().mockResolvedValue([])
    jest.mocked(listarMeusPontos).mockClear().mockResolvedValue([])
    jest.mocked(listarPremiosDoEstabelecimento).mockClear().mockResolvedValue([])
    hideAsyncMock.mockClear()
    jest.mocked(AppState.addEventListener).mockClear()
    tokenGuardado = null
    lerTokenMock.mockReset()
    lerTokenMock.mockImplementation(async () => tokenGuardado)
    jest.mocked(salvarToken).mockImplementation(async (token) => {
      tokenGuardado = token
    })
    jest.mocked(removerToken).mockImplementation(async () => {
      tokenGuardado = null
    })
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('abre a tela de login pelo endereço que o Expo Go usa', async () => {
    await abrirApp('exp://192.168.0.69:8081')

    expect(screen.getByRole('header', { name: 'Entrar' })).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('não abre a tela inicial sem login, nem por link direto', async () => {
    const rotas = await abrirApp('/cliente/perfil')

    expect(rotas.getPathname()).toBe('/')
    expect(screen.queryByRole('heading', { name: 'Perfil' })).not.toBeOnTheScreen()
  })

  it.each([
    ['cliente', 'inicio', 'Buscar salão, barbearia ou serviço'],
    ['profissional', 'agenda', 'Sem horários de atendimento neste dia.'],
    ['gestor', 'painel', 'Profissionais'],
  ])('entra como %s e abre a aba %s sem a tela de login no histórico', async (perfil, aba, texto) => {
    entrarMock.mockResolvedValue(tokenDoPerfil(perfil))
    const rotas = await abrirApp()

    await fazerLogin()

    expect(rotas.getPathname()).toBe(`/${perfil}/${aba}`)
    expect(await screen.findByText(texto)).toBeOnTheScreen()
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('abre a aba Perfil do profissional pela barra', async () => {
    entrarMock.mockResolvedValue(tokenDoPerfil('profissional'))
    const rotas = await abrirApp()
    await fazerLogin()

    await fireEvent.press(screen.getByLabelText(/^Perfil, tab, /))

    expect(await screen.findByText('Carla Mendes')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/profissional/perfil')
  })

  it('sai pelo perfil completo do profissional e volta ao login sem histórico', async () => {
    entrarMock.mockResolvedValue(tokenDoPerfil('profissional'))
    const rotas = await abrirApp()
    await fazerLogin()
    await fireEvent.press(screen.getByLabelText(/^Perfil, tab, /))
    await screen.findByText('Carla Mendes')
    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }))
    expect(await screen.findByRole('header', { name: 'Entrar' })).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/')
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('abre a aba Perfil do cliente pela barra, com os dados da conta', async () => {
    entrarMock.mockResolvedValue(tokenDoPerfil('cliente'))
    const rotas = await abrirApp()
    await fazerLogin()

    await fireEvent.press(screen.getByLabelText(/^Perfil, tab, /))

    expect(await screen.findByText('Ana Souza')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Meus dados' })).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/perfil')
  })

  it('abre "Meus dados" em pilha sobre a barra pelo Perfil do cliente e volta ao Perfil', async () => {
    tokenGuardado = tokenDoPerfil('cliente')
    const rotas = await renderRouter('./src/app', { initialUrl: '/cliente/perfil' })

    await fireEvent.press(await screen.findByRole('button', { name: 'Meus dados' }))

    expect(await screen.findByLabelText('Nome')).toHaveDisplayValue('Ana')
    expect(rotas.getPathname()).toBe('/cliente/meus-dados')
    expect(screen.queryByLabelText(/^Perfil, tab, /)).not.toBeOnTheScreen()

    await act(async () => testRouter.back())

    expect(rotas.getPathname()).toBe('/cliente/perfil')
    expect(await screen.findByText('Ana Souza')).toBeOnTheScreen()
  })

  it('não abre "Meus dados" sem login', async () => {
    const rotas = await abrirApp('/cliente/meus-dados')

    expect(rotas.getPathname()).toBe('/')
    expect(buscarMeusDados).not.toHaveBeenCalled()
  })

  it.each(['profissional', 'gestor'])('não abre "Meus dados" do cliente para o %s, nem por link direto', async (perfil) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp('/cliente/meus-dados')

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByLabelText('CPF')).not.toBeOnTheScreen()
    expect(buscarMeusDados).not.toHaveBeenCalled()
  })

  it.each([
    ['cliente', 'Ana Souza'],
    ['profissional', 'Carla Mendes'],
    ['gestor', 'Bruno Lima'],
  ])('abre o Fale Conosco em pilha pelo Perfil do %s e volta ao Perfil', async (perfil, textoDoPerfil) => {
    tokenGuardado = tokenDoPerfil(perfil)
    const rotas = await renderRouter('./src/app', { initialUrl: `/${perfil}/perfil` })
    await screen.findByText(textoDoPerfil)

    await fireEvent.press(screen.getByRole('button', { name: 'Ajuda' }))

    expect(await screen.findByText('agiliza.puc@gmail.com')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe(`/${perfil}/fale-conosco`)
    expect(screen.queryByLabelText(/^Perfil, tab, /)).not.toBeOnTheScreen()

    await act(async () => testRouter.back())

    expect(rotas.getPathname()).toBe(`/${perfil}/perfil`)
    expect(await screen.findByText(textoDoPerfil)).toBeOnTheScreen()
  })

  it('não abre o Fale Conosco sem login', async () => {
    const rotas = await abrirApp('/cliente/fale-conosco')

    expect(rotas.getPathname()).toBe('/')
    expect(screen.queryByText('agiliza.puc@gmail.com')).not.toBeOnTheScreen()
  })

  it.each([
    ['gestor', 'cliente'],
    ['profissional', 'gestor'],
    ['cliente', 'profissional'],
  ])('não abre o Fale Conosco do %s para o %s, nem por link direto', async (dono, perfil) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp(`/${dono}/fale-conosco`)

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByText('agiliza.puc@gmail.com')).not.toBeOnTheScreen()
  })

  it('sai sem confirmação e não deixa a tela inicial no histórico', async () => {
    entrarMock.mockResolvedValue(tokenDoPerfil('cliente'))
    const rotas = await abrirApp()
    await fazerLogin()

    await sairPeloPerfil()

    expect(await screen.findByRole('header', { name: 'Entrar' })).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/')
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('segura a tela de abertura enquanto lê o token', async () => {
    lerTokenMock.mockReturnValue(new Promise(() => {}))

    await renderRouter('./src/app', { initialUrl: '/' })

    expect(SplashScreen.preventAutoHideAsync).toHaveBeenCalled()
    expect(screen.queryByRole('header')).not.toBeOnTheScreen()
    expect(hideAsyncMock).not.toHaveBeenCalled()
  })

  it('reabre direto na tela inicial com o token guardado ainda válido', async () => {
    tokenGuardado = tokenDoPerfil('gestor')

    const rotas = await abrirApp()

    expect(rotas.getPathname()).toBe('/gestor/painel')
    expect(screen.getByRole('heading', { name: 'Painel' })).toBeOnTheScreen()
    expect(screen.queryByRole('header', { name: 'Entrar' })).not.toBeOnTheScreen()
    expect(hideAsyncMock).toHaveBeenCalled()
  })

  it('reabre na tela de login depois de sair', async () => {
    entrarMock.mockResolvedValue(tokenDoPerfil('cliente'))
    const primeiraAbertura = await abrirApp()
    await fazerLogin()
    await sairPeloPerfil()
    await screen.findByRole('header', { name: 'Entrar' })
    await primeiraAbertura.unmount()

    const rotas = await abrirApp()

    expect(rotas.getPathname()).toBe('/')
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it.each([
    ['vencido', criarToken({ email: 'ana@exemplo.com', role: 'cliente', exp: 1 })],
    ['ilegível', 'token-quebrado'],
  ])('abre na tela de login com o aviso quando o token guardado está %s', async (_, token) => {
    tokenGuardado = token

    const rotas = await abrirApp('/cliente/perfil')

    expect(rotas.getPathname()).toBe('/')
    expect(screen.getByRole('alert')).toHaveTextContent(AVISO_SESSAO_EXPIRADA)
    expect(tokenGuardado).toBeNull()
  })

  it('leva para a tela de login com o aviso quando o token vence com o app em segundo plano', async () => {
    tokenGuardado = tokenDoPerfil('cliente')
    const rotas = await abrirApp()

    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 2 * 60 * 60 * 1000)
    await voltarAoApp()

    expect(await screen.findByRole('alert')).toHaveTextContent(AVISO_SESSAO_EXPIRADA)
    expect(rotas.getPathname()).toBe('/')
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('leva para a tela de login com o aviso num 401 da primeira chamada autenticada', async () => {
    tokenGuardado = tokenDoPerfil('cliente')
    const rotas = await abrirApp()

    await act(async () => {
      await api.get('/agendamentos', { adapter: respondendo(401) }).catch(() => {})
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(AVISO_SESSAO_EXPIRADA)
    expect(rotas.getPathname()).toBe('/')
    expect(tokenGuardado).toBeNull()
  })

  it('não volta para a tela de login quem está logado, nem por link direto', async () => {
    tokenGuardado = tokenDoPerfil('cliente')

    const rotas = await abrirApp('/')

    expect(rotas.getPathname()).toBe('/cliente/inicio')
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('abre as fotos do estabelecimento em pilha pelo atalho do Painel e volta ao Painel', async () => {
    tokenGuardado = tokenDoPerfil('gestor')
    const rotas = await abrirApp()

    await fireEvent.press(screen.getByRole('button', { name: 'Fotos do estabelecimento' }))

    expect(await screen.findByText('Nenhuma foto na galeria')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/gestor/fotos')
    expect(screen.queryByLabelText(/^Painel, tab, /)).not.toBeOnTheScreen()
    expect(testRouter.canGoBack()).toBe(true)

    await act(async () => testRouter.back())

    expect(await screen.findByRole('heading', { name: 'Painel' })).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/gestor/painel')
  })

  it.each(['cliente', 'profissional'])('não abre as fotos do estabelecimento para o %s, nem por link direto', async (perfil) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp('/gestor/fotos')

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByText('Nenhuma foto na galeria')).not.toBeOnTheScreen()
    expect(listarFotosGaleria).not.toHaveBeenCalled()
  })

  it('não abre as fotos do estabelecimento sem login', async () => {
    const rotas = await abrirApp('/gestor/fotos')

    expect(rotas.getPathname()).toBe('/')
    expect(listarFotosGaleria).not.toHaveBeenCalled()
  })

  it('abre a lista de profissionais em pilha pelo atalho do Painel e volta ao Painel', async () => {
    tokenGuardado = tokenDoPerfil('gestor')
    const rotas = await abrirApp()

    await fireEvent.press(screen.getByRole('button', { name: 'Profissionais' }))

    expect(await screen.findByText('Nenhum profissional cadastrado')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/gestor/profissionais')
    expect(screen.queryByLabelText(/^Painel, tab, /)).not.toBeOnTheScreen()
    expect(testRouter.canGoBack()).toBe(true)

    await act(async () => testRouter.back())

    expect(await screen.findByRole('heading', { name: 'Painel' })).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/gestor/painel')
  })

  describe('horários do profissional pelo gestor', () => {
    const RAFAEL = {
      id: 'prof-2',
      nome: 'Rafael',
      sobrenome: 'Souza',
      email: 'rafael.souza@email.com',
      foto: null,
      servicos: [],
      temHorarios: false,
    }
    const SEM_HORARIOS = /^Sem horários cadastrados\./

    beforeEach(() => {
      jest.mocked(listarProfissionais).mockResolvedValue([RAFAEL])
      jest.mocked(buscarProfissional).mockResolvedValue({ ...RAFAEL, cpf: '52998224725', telefone: '31988881001' })
      jest.mocked(listarDisponibilidades).mockReset().mockResolvedValue([])
    })

    async function abrirHorarios() {
      tokenGuardado = tokenDoPerfil('gestor')
      const rotas = await abrirApp()
      await fireEvent.press(screen.getByRole('button', { name: 'Profissionais' }))
      await fireEvent.press(await screen.findByRole('button', { name: 'Horários de Rafael Souza' }))
      await screen.findByText('Horários cadastrados')
      return rotas
    }

    it('abre os horários em pilha pelo cartão e volta à lista', async () => {
      const rotas = await abrirHorarios()

      expect(rotas.getPathname()).toBe('/gestor/profissionais/prof-2/horarios')
      expect(listarDisponibilidades).toHaveBeenCalledWith('prof-2')
      expect(testRouter.canGoBack()).toBe(true)

      await act(async () => testRouter.back())

      expect(await screen.findByRole('button', { name: 'Horários de Rafael Souza' })).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/profissionais')
    })

    it('atualiza o aviso de sem horários do cartão ao voltar', async () => {
      await abrirHorarios()
      jest.mocked(listarProfissionais).mockClear().mockResolvedValue([{ ...RAFAEL, temHorarios: true }])

      await act(async () => testRouter.back())

      await screen.findByRole('button', { name: 'Horários de Rafael Souza' })
      expect(screen.queryByText(SEM_HORARIOS)).not.toBeOnTheScreen()
      expect(listarProfissionais).toHaveBeenCalledTimes(1)
    })

    it('continua abrindo a edição pelo endereço do profissional', async () => {
      tokenGuardado = tokenDoPerfil('gestor')

      const rotas = await renderRouter('./src/app', { initialUrl: '/gestor/profissionais/prof-2?estabelecimentoId=est-1' })

      expect(await screen.findByRole('button', { name: 'Salvar alterações' })).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/profissionais/prof-2')
      expect(listarDisponibilidades).not.toHaveBeenCalled()
    })

    it.each(['cliente', 'profissional'])('não abre os horários para o %s, nem por link direto', async (perfil) => {
      tokenGuardado = tokenDoPerfil(perfil)

      const rotas = await abrirApp('/gestor/profissionais/prof-2/horarios?nome=Rafael%20Souza')

      expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
      expect(screen.queryByText('Rafael Souza')).not.toBeOnTheScreen()
      expect(listarDisponibilidades).not.toHaveBeenCalled()
    })
  })

  it.each([
    ['cliente', '/gestor/painel'],
    ['profissional', '/gestor/painel'],
    ['cliente', '/gestor/profissionais'],
    ['profissional', '/gestor/profissionais'],
  ])('não abre para o %s a tela %s, nem por link direto', async (perfil, url) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp(url)

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByRole('button', { name: 'Profissionais' })).not.toBeOnTheScreen()
    expect(listarProfissionais).not.toHaveBeenCalled()
  })

  it.each(['cliente', 'profissional'])('não abre a fidelidade do gestor para o %s, nem por link direto', async (perfil) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp('/gestor/fidelidade')

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByRole('button', { name: 'Novo prêmio' })).not.toBeOnTheScreen()
    expect(buscarEstabelecimentoMock).not.toHaveBeenCalled()
  })

  it.each(['cliente', 'profissional'])('não abre os serviços do gestor para o %s, nem por link direto', async (perfil) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp('/gestor/servicos')

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByRole('button', { name: 'Cadastrar novo serviço' })).not.toBeOnTheScreen()
    expect(listarServicosDoCatalogo).not.toHaveBeenCalled()
  })

  it.each(['cliente', 'profissional'])('não abre o formulário de prêmio do gestor para o %s, nem por link direto', async (perfil) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp('/gestor/premios/novo?estabelecimentoId=est-1')

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByRole('button', { name: 'Salvar prêmio' })).not.toBeOnTheScreen()
    expect(listarServicos).not.toHaveBeenCalled()
  })

  it.each(['cliente', 'profissional'])('não abre o cadastro de profissional do gestor para o %s, nem por link direto', async (perfil) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp('/gestor/profissionais/novo?estabelecimentoId=est-1')

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByRole('button', { name: 'Cadastrar profissional' })).not.toBeOnTheScreen()
    expect(listarServicos).not.toHaveBeenCalled()
  })

  it.each(['cliente', 'profissional'])('não abre a edição de profissional do gestor para o %s, nem por link direto', async (perfil) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp('/gestor/profissionais/prof-1?estabelecimentoId=est-1')

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByRole('button', { name: 'Salvar alterações' })).not.toBeOnTheScreen()
    expect(buscarProfissional).not.toHaveBeenCalled()
  })

  it('abre a tela "Criar conta" pelo link da tela de login', async () => {
    const rotas = await abrirApp()

    await fireEvent.press(screen.getByRole('link', { name: 'Criar conta' }))

    expect(await screen.findByRole('header', { name: 'Criar conta' })).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cadastro')
  })

  it('abre o formulário vazio ao voltar para a tela "Criar conta"', async () => {
    await abrirApp()
    await fireEvent.press(screen.getByRole('link', { name: 'Criar conta' }))
    await screen.findByRole('header', { name: 'Criar conta' })
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Ana')

    await act(async () => testRouter.back())
    await screen.findByRole('header', { name: 'Entrar' })
    await fireEvent.press(screen.getByRole('link', { name: 'Criar conta' }))

    expect(await screen.findByRole('header', { name: 'Criar conta' })).toBeOnTheScreen()
    expect(screen.getByLabelText('Nome')).toHaveProp('value', '')
  })

  it('volta para a tela "Entrar" com o aviso depois de criar a conta, sem histórico', async () => {
    const rotas = await abrirApp()
    await abrirCadastro()

    await criarConta()

    expect(await screen.findByRole('summary')).toHaveTextContent(AVISO_CONTA_CRIADA)
    expect(rotas.getPathname()).toBe('/')
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('não traz o aviso de conta criada de volta depois de ir ao cadastro e voltar', async () => {
    await abrirApp()
    await abrirCadastro()
    await criarConta()
    await screen.findByRole('summary')

    await abrirCadastro()
    await voltarParaEntrar()
    expect(screen.queryByText(AVISO_CONTA_CRIADA)).not.toBeOnTheScreen()

    await abrirCadastro()
    await act(async () => testRouter.back())
    await screen.findByRole('header', { name: 'Entrar' })
    expect(screen.queryByText(AVISO_CONTA_CRIADA)).not.toBeOnTheScreen()
  })

  it('tira o aviso de conta criada quando a tentativa de entrar mostra erro do servidor', async () => {
    entrarMock.mockRejectedValue(new LoginError('E-mail ou senha inválidos.'))
    await abrirApp()
    await abrirCadastro()
    await criarConta()
    await screen.findByRole('summary')

    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
    await fireEvent.changeText(screen.getByLabelText('Senha'), 'errada')
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos.')
    expect(screen.queryByText(AVISO_CONTA_CRIADA)).not.toBeOnTheScreen()
  })

  it('volta para a tela "Entrar" pelo link e pelo voltar, sem acumular telas', async () => {
    const rotas = await abrirApp()

    await abrirCadastro()
    await act(async () => testRouter.back())
    await screen.findByRole('header', { name: 'Entrar' })
    expect(testRouter.canGoBack()).toBe(false)

    for (let vez = 0; vez < 3; vez++) {
      await abrirCadastro()
      await voltarParaEntrar()
    }

    expect(rotas.getPathname()).toBe('/')
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('chega à tela "Entrar" pelo link "Realizar login" com o cadastro aberto direto', async () => {
    const rotas = await abrirApp('/cadastro')

    await voltarParaEntrar()

    expect(rotas.getPathname()).toBe('/')
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('não abre a tela "Criar conta" para quem está logado, nem por link direto', async () => {
    tokenGuardado = tokenDoPerfil('cliente')

    const rotas = await abrirApp('/cadastro')

    expect(rotas.getPathname()).toBe('/cliente/inicio')
    expect(screen.queryByRole('header', { name: 'Criar conta' })).not.toBeOnTheScreen()
  })

  it('abre a tela "Avaliar atendimento" em pilha para o cliente', async () => {
    tokenGuardado = tokenDoPerfil('cliente')
    jest.mocked(listarMeusAgendamentos).mockResolvedValue([
      {
        id: 'ag-1',
        status: STATUS_AGENDAMENTO.CONCLUIDO,
        dataHoraInicio: '2026-09-03T15:00:00',
        dataHoraFim: '2026-09-03T16:00:00',
        clienteId: 'cli-1',
        servico: { id: 'srv-1', nome: 'Combo Corte + Barba' },
        profissional: { id: 'prof-1', nome: 'Carla', sobrenome: 'Mendes' },
        estabelecimento: { id: 'est-1', nome: 'Barbearia Silva', fotoAtualizadaEm: null },
      },
    ])

    const rotas = await renderRouter('./src/app', { initialUrl: '/cliente/agendamentos/ag-1/avaliar' })

    expect(await screen.findByText('Barbearia Silva')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/agendamentos/ag-1/avaliar')
    expect(screen.queryByLabelText(/^Perfil, tab, /)).not.toBeOnTheScreen()
  })

  it('não abre a tela "Avaliar atendimento" sem login', async () => {
    const rotas = await abrirApp('/cliente/agendamentos/ag-1/avaliar')

    expect(rotas.getPathname()).toBe('/')
    expect(listarMeusAgendamentos).not.toHaveBeenCalled()
  })

  it.each(['profissional', 'gestor'])('não abre a avaliação de atendimento para o %s, nem por link direto', async (perfil) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp('/cliente/agendamentos/ag-1/avaliar')

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByText('Como foi seu atendimento?')).not.toBeOnTheScreen()
    expect(listarMeusAgendamentos).not.toHaveBeenCalled()
  })

  it('abre a aba "Meus agendamentos" do cliente com a barra inferior visível', async () => {
    tokenGuardado = tokenDoPerfil('cliente')

    const rotas = await renderRouter('./src/app', { initialUrl: '/cliente/agenda' })

    expect(await screen.findByRole('heading', { name: 'Meus agendamentos' })).toBeOnTheScreen()
    expect(await screen.findByText('Nenhum agendamento próximo')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/agenda')
    expect(screen.getByLabelText(/^Agenda, tab, /)).toBeSelected()
  })

  it('não abre "Meus agendamentos" sem login', async () => {
    const rotas = await abrirApp('/cliente/agenda')

    expect(rotas.getPathname()).toBe('/')
    expect(listarMeusAgendamentos).not.toHaveBeenCalled()
  })

  it.each(['profissional', 'gestor'])('não abre "Meus agendamentos" do cliente para o %s, nem por link direto', async (perfil) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp('/cliente/agenda')

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByRole('heading', { name: 'Meus agendamentos' })).not.toBeOnTheScreen()
    expect(listarMeusAgendamentos).not.toHaveBeenCalled()
  })

  it('abre a aba Fidelidade do cliente com a barra inferior visível', async () => {
    tokenGuardado = tokenDoPerfil('cliente')

    const rotas = await renderRouter('./src/app', { initialUrl: '/cliente/fidelidade' })

    expect(await screen.findByText('Nenhum ponto ainda')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/fidelidade')
    expect(screen.getByLabelText(/^Fidelidade, tab, /)).toBeSelected()
  })

  it('abre os prêmios do estabelecimento em pilha sobre a barra e volta à aba Fidelidade', async () => {
    tokenGuardado = tokenDoPerfil('cliente')
    jest.mocked(listarMeusPontos).mockResolvedValue([
      { id: 'est-1', nome: 'Barbearia Silva', foto: null, fidelidade: true, pontos: 120 },
    ])
    const rotas = await renderRouter('./src/app', { initialUrl: '/cliente/fidelidade' })

    await fireEvent.press(await screen.findByRole('button', { name: /^Barbearia Silva, / }))

    expect(await screen.findByText('Seu saldo aqui')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/fidelidade/est-1')
    expect(screen.queryByLabelText(/^Perfil, tab, /)).not.toBeOnTheScreen()

    await act(async () => testRouter.back())

    expect(rotas.getPathname()).toBe('/cliente/fidelidade')
    expect(await screen.findByRole('button', { name: /^Barbearia Silva, / })).toBeOnTheScreen()
  })

  it.each(['/cliente/fidelidade', '/cliente/fidelidade/est-1?nome=Barbearia'])('não abre %s sem login', async (url) => {
    const rotas = await abrirApp(url)

    expect(rotas.getPathname()).toBe('/')
    expect(listarMeusPontos).not.toHaveBeenCalled()
    expect(listarPremiosDoEstabelecimento).not.toHaveBeenCalled()
  })

  it.each([
    ['profissional', '/cliente/fidelidade'],
    ['gestor', '/cliente/fidelidade'],
    ['profissional', '/cliente/fidelidade/est-1?nome=Barbearia'],
    ['gestor', '/cliente/fidelidade/est-1?nome=Barbearia'],
  ])('não abre para o %s a fidelidade do cliente em %s, nem por link direto', async (perfil, url) => {
    tokenGuardado = tokenDoPerfil(perfil)

    const rotas = await abrirApp(url)

    expect(rotas.getPathname()).toBe(ABA_INICIAL[perfil])
    expect(screen.queryByText('Seu saldo aqui')).not.toBeOnTheScreen()
    expect(listarMeusPontos).not.toHaveBeenCalled()
    expect(listarPremiosDoEstabelecimento).not.toHaveBeenCalled()
  })
})
