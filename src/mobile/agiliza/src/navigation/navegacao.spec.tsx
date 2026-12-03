import { router, Stack, type Href } from 'expo-router'
import { act, fireEvent, renderRouter, screen, testRouter, within } from 'expo-router/testing-library'
import { Text } from 'react-native'
import { consultarMinhaAgenda } from '@/services/agendaProfissionalService'
import { listarMeusAgendamentos } from '@/services/agendamentosService'
import { lerToken, removerToken, salvarToken } from '@/services/armazenamentoToken'
import { entrar } from '@/services/authService'
import { listarMinhasAvaliacoes } from '@/services/avaliacoesService'
import { listarBloqueios } from '@/services/bloqueiosService'
import { listarMinhasDisponibilidades } from '@/services/disponibilidadesService'
import { buscarMeuEstabelecimento, listarServicos } from '@/services/estabelecimentoService'
import { listarMeusPontos, listarPremiosDoEstabelecimento } from '@/services/fidelidadeService'
import { buscarMeuFuncionamento, consultarAvaliacoes, consultarPerfil } from '@/services/perfilProfissionalService'
import { listarPremios } from '@/services/premiosService'
import { listarServicos as listarServicosDoCatalogo } from '@/services/servicosService'
import { tokenDoPerfil } from '@/testes/token'
import { AVALIACOES_PROFISSIONAL, PERFIL_PROFISSIONAL } from '@/testes/perfilProfissional'
import { LayoutStacks } from './LayoutStacks'
import { LayoutTabs } from './LayoutTabs'
import type { Aba } from './tabs'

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

jest.mock('@/services/estabelecimentoService', () => ({
  buscarEstabelecimentos: jest.fn(() => Promise.resolve([])),
  buscarMeuEstabelecimento: jest.fn(),
  listarServicos: jest.fn(),
}))

jest.mock('@/services/disponibilidadesService', () => ({
  listarMinhasDisponibilidades: jest.fn(),
}))

jest.mock('@/services/bloqueiosService', () => ({
  listarBloqueios: jest.fn(),
}))

jest.mock('@/services/perfilProfissionalService', () => ({
  buscarMeuFuncionamento: jest.fn(),
  consultarPerfil: jest.fn(),
  consultarAvaliacoes: jest.fn(),
}))

jest.mock('@/services/fidelidadeService', () => ({
  listarMeusPontos: jest.fn(),
  listarPremiosDoEstabelecimento: jest.fn(),
}))

jest.mock('@/services/premiosService', () => ({
  listarPremios: jest.fn(),
}))

jest.mock('@/services/servicosService', () => {
  const real = jest.requireActual('@/services/servicosService')
  return { ...real, listarServicos: jest.fn() }
})

jest.mock('@/services/armazenamentoToken', () => ({
  lerToken: jest.fn(),
  salvarToken: jest.fn(),
  removerToken: jest.fn(),
}))

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve(true)),
  hideAsync: jest.fn(() => Promise.resolve()),
}))

const PERFIS = [
  ['cliente', ['Início', 'Buscar', 'Agenda', 'Fidelidade', 'Perfil']],
  ['profissional', ['Agenda', 'Disponibilidade', 'Bloqueios', 'Perfil']],
  ['gestor', ['Painel', 'Agenda', 'Serviços', 'Fidelidade', 'Perfil']],
] as const

const ABA_INICIAL = {
  cliente: { rota: 'inicio', rotulo: 'Início', titulo: 'Início' },
  profissional: { rota: 'agenda', rotulo: 'Agenda', titulo: 'Minha agenda' },
  gestor: { rota: 'painel', rotulo: 'Painel', titulo: 'Painel' },
} as const

const ABAS_HABILITADAS = {
  cliente: ['Início', 'Buscar', 'Agenda', 'Fidelidade', 'Perfil'],
  profissional: ['Agenda', 'Disponibilidade', 'Bloqueios', 'Perfil'],
  gestor: ['Painel', 'Agenda', 'Serviços', 'Fidelidade', 'Perfil'],
} as const

type PerfilTeste = keyof typeof ABA_INICIAL

const ABAS_FALSAS: Aba[] = [
  { rota: 'inicio', rotulo: 'Início', icone: 'casa', habilitada: false },
  { rota: 'agenda', rotulo: 'Agenda', icone: 'calendario', habilitada: true },
  { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
]

let tokenGuardado: string | null = null

function abas() {
  return screen.queryAllByLabelText(/, tab, \d of \d$/)
}

function aba(rotulo: string) {
  return screen.getByLabelText(new RegExp(`^${rotulo}, tab, `))
}

function rotulosDasAbas() {
  return abas().map((item) => String(item.props.accessibilityLabel).split(',')[0])
}

async function abrirLogado(perfil: PerfilTeste) {
  tokenGuardado = tokenDoPerfil(perfil)
  const rotas = await renderRouter('./src/app', { initialUrl: '/' })
  await screen.findByRole('heading', { name: ABA_INICIAL[perfil].titulo })
  return rotas
}

function TelaEmPilha() {
  return (
    <>
      <Stack.Screen options={{ title: 'Detalhe' }} />
      <Text>Conteúdo do detalhe</Text>
    </>
  )
}

async function abrirEmMemoria() {
  return renderRouter(
    {
      'cliente/_layout': { default: LayoutStacks, unstable_settings: { anchor: '(tabs)' } },
      'cliente/(tabs)/_layout': {
        default: () => <LayoutTabs abas={ABAS_FALSAS} />,
        unstable_settings: { anchor: 'agenda' },
      },
      'cliente/(tabs)/inicio': () => null,
      'cliente/(tabs)/agenda': () => <Text>Tela da agenda</Text>,
      'cliente/(tabs)/perfil': () => <Text>Tela do perfil</Text>,
      'cliente/detalhe': TelaEmPilha,
    },
    { initialUrl: '/cliente' },
  )
}

describe('navegação por abas', () => {
  beforeEach(() => {
    tokenGuardado = null
    jest.mocked(entrar).mockReset()
    jest.mocked(buscarMeuEstabelecimento).mockResolvedValue({ id: 'est-1', fidelidade: true })
    jest.mocked(listarServicos).mockResolvedValue([])
    jest.mocked(listarServicosDoCatalogo).mockResolvedValue([])
    jest.mocked(listarPremios).mockResolvedValue([])
    jest.mocked(listarMinhasDisponibilidades).mockResolvedValue([])
    jest.mocked(listarBloqueios).mockResolvedValue([])
    jest.mocked(buscarMeuFuncionamento).mockResolvedValue(undefined)
    jest.mocked(consultarPerfil).mockResolvedValue(PERFIL_PROFISSIONAL)
    jest.mocked(consultarAvaliacoes).mockResolvedValue(AVALIACOES_PROFISSIONAL)
    jest.mocked(listarMeusAgendamentos).mockClear().mockResolvedValue([])
    jest.mocked(listarMinhasAvaliacoes).mockClear().mockResolvedValue([])
    jest.mocked(consultarMinhaAgenda).mockReset().mockResolvedValue({
      data: '2026-11-24',
      disponibilidades: [],
      bloqueios: [],
      agendamentos: [],
    })
    jest.mocked(listarMeusPontos).mockClear().mockResolvedValue([])
    jest.mocked(listarPremiosDoEstabelecimento).mockClear().mockResolvedValue([])
    jest.mocked(lerToken).mockReset()
    jest.mocked(lerToken).mockImplementation(async () => tokenGuardado)
    jest.mocked(salvarToken).mockImplementation(async (token) => {
      tokenGuardado = token
    })
    jest.mocked(removerToken).mockImplementation(async () => {
      tokenGuardado = null
    })
  })

  describe('com as rotas do app', () => {
    it.each(PERFIS)('mostra as abas do %s na ordem da barra', async (perfil, rotulos) => {
      await abrirLogado(perfil)

      expect(rotulosDasAbas()).toEqual(rotulos)
    })

    it.each(PERFIS)('mostra ícone e rótulo em cada aba do %s', async (perfil, rotulos) => {
      await abrirLogado(perfil)

      for (const rotulo of rotulos) {
        expect(within(aba(rotulo)).getByText(rotulo)).toBeOnTheScreen()
        expect(within(aba(rotulo)).getAllByTestId(/^icone-/, { includeHiddenElements: true }).length).toBeGreaterThan(0)
      }
    })

    it.each(PERFIS)('abre o %s na primeira aba habilitada, destacada, sem histórico', async (perfil, rotulos) => {
      const { rota, rotulo: inicial } = ABA_INICIAL[perfil]
      const rotas = await abrirLogado(perfil)

      expect(rotas.getPathname()).toBe(`/${perfil}/${rota}`)
      expect(aba(inicial)).toBeSelected()
      expect(aba(inicial)).toBeEnabled()
      rotulos.filter((rotulo) => rotulo !== inicial).forEach((rotulo) => expect(aba(rotulo)).not.toBeSelected())
      expect(testRouter.canGoBack()).toBe(false)
    })

    it.each(PERFIS)('anuncia como indisponíveis as abas do %s que ainda não têm tela', async (perfil, rotulos) => {
      const habilitadas: readonly string[] = ABAS_HABILITADAS[perfil]
      await abrirLogado(perfil)

      habilitadas.forEach((rotulo) => expect(aba(rotulo)).toBeEnabled())
      rotulos.filter((rotulo) => !habilitadas.includes(rotulo)).forEach((rotulo) => expect(aba(rotulo)).toBeDisabled())
    })

    it('abre a tela Buscar ao tocar na aba correspondente', async () => {
      const rotas = await abrirLogado('cliente')
      await fireEvent.press(aba('Perfil'))
      await screen.findByRole('heading', { name: 'Perfil' })

      await fireEvent.press(aba('Buscar'))

      expect(rotas.getPathname()).toBe('/cliente/busca')
      expect(screen.getByRole('heading', { name: 'Buscar' })).toBeOnTheScreen()
    })

    it('abre a aba Agenda do cliente com o título "Meus agendamentos" e recarrega ao voltar', async () => {
      const rotas = await abrirLogado('cliente')
      jest.mocked(listarMeusAgendamentos).mockClear()

      await fireEvent.press(aba('Agenda'))

      expect(rotas.getPathname()).toBe('/cliente/agenda')
      expect(await screen.findByRole('heading', { name: 'Meus agendamentos' })).toBeOnTheScreen()
      expect(await screen.findByText('Nenhum agendamento próximo')).toBeOnTheScreen()
      expect(aba('Agenda')).toBeSelected()
      expect(abas()).toHaveLength(5)

      await fireEvent.press(aba('Perfil'))
      await fireEvent.press(aba('Agenda'))
      expect(jest.mocked(listarMeusAgendamentos)).toHaveBeenCalledTimes(2)
    })

    it('abre a aba Fidelidade do cliente com o título "Fidelidade" e recarrega ao voltar', async () => {
      const rotas = await abrirLogado('cliente')

      await fireEvent.press(aba('Fidelidade'))

      expect(rotas.getPathname()).toBe('/cliente/fidelidade')
      expect(await screen.findByRole('heading', { name: 'Fidelidade' })).toBeOnTheScreen()
      expect(await screen.findByText('Nenhum ponto ainda')).toBeOnTheScreen()
      expect(aba('Fidelidade')).toBeSelected()

      await fireEvent.press(aba('Perfil'))
      await fireEvent.press(aba('Fidelidade'))
      expect(jest.mocked(listarMeusPontos)).toHaveBeenCalledTimes(2)
    })

    it('mostra o cabeçalho com o título da aba', async () => {
      await abrirLogado('gestor')

      expect(screen.getByRole('heading', { name: 'Painel' })).toBeOnTheScreen()
    })

    it('mostra a barra e o título "Minha agenda" na aba inicial do profissional', async () => {
      await abrirLogado('profissional')

      expect(screen.getByRole('heading', { name: 'Minha agenda' })).toBeOnTheScreen()
      expect(await screen.findByText('Sem horários de atendimento neste dia.')).toBeOnTheScreen()
      expect(abas()).toHaveLength(4)
    })

    it('abre a aba Bloqueios do profissional com o título "Bloquear horário"', async () => {
      await abrirLogado('profissional')

      await fireEvent.press(aba('Bloqueios'))

      expect(await screen.findByRole('heading', { name: 'Bloquear horário' })).toBeOnTheScreen()
      expect(await screen.findByText('Novo bloqueio / folga')).toBeOnTheScreen()
      expect(aba('Bloqueios')).toBeSelected()
    })

    it('abre a aba Agenda do profissional com o título "Minha agenda"', async () => {
      const rotas = await abrirLogado('profissional')

      await fireEvent.press(aba('Agenda'))

      expect(rotas.getPathname()).toBe('/profissional/agenda')
      expect(await screen.findByRole('heading', { name: 'Minha agenda' })).toBeOnTheScreen()
      expect(await screen.findByText('Sem horários de atendimento neste dia.')).toBeOnTheScreen()
      expect(aba('Agenda')).toBeSelected()
      expect(consultarMinhaAgenda).toHaveBeenCalled()
    })

    it('abre o perfil completo do profissional e recarrega ao voltar à aba', async () => {
      await abrirLogado('profissional')
      jest.mocked(consultarPerfil).mockClear()
      await fireEvent.press(aba('Perfil'))
      expect(await screen.findByText('Carla Mendes')).toBeOnTheScreen()
      expect(screen.getByRole('heading', { name: 'Perfil' })).toBeOnTheScreen()
      expect(aba('Perfil')).toBeSelected()
      await fireEvent.press(aba('Disponibilidade'))
      await fireEvent.press(aba('Perfil'))
      expect(jest.mocked(consultarPerfil)).toHaveBeenCalledTimes(2)
    })

    it('troca as abas ao sair como gestor e entrar como cliente', async () => {
      const rotas = await abrirLogado('gestor')
      jest.mocked(entrar).mockResolvedValue(tokenDoPerfil('cliente'))
      await fireEvent.press(aba('Perfil'))

      await fireEvent.press(await screen.findByRole('button', { name: 'Sair' }))
      await screen.findByRole('header', { name: 'Entrar' })
      await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
      await fireEvent.changeText(screen.getByLabelText('Senha'), 'segredo')
      await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))
      await screen.findByRole('heading', { name: 'Início' })

      expect(rotas.getPathname()).toBe('/cliente/inicio')
      expect(rotulosDasAbas()).toEqual(['Início', 'Buscar', 'Agenda', 'Fidelidade', 'Perfil'])
      expect(testRouter.canGoBack()).toBe(false)
    })

    it('não abre as abas de outro perfil por link direto', async () => {
      tokenGuardado = tokenDoPerfil('cliente')

      const rotas = await renderRouter('./src/app', { initialUrl: '/gestor/perfil' })
      await screen.findByRole('heading', { name: 'Início' })

      expect(rotas.getPathname()).toBe('/cliente/inicio')
      expect(rotulosDasAbas()).not.toContain('Painel')
    })
  })

  describe('com rotas em memória', () => {
    it('abre na primeira aba habilitada, sem histórico', async () => {
      const rotas = await abrirEmMemoria()

      expect(rotas.getPathname()).toBe('/cliente/agenda')
      expect(aba('Agenda')).toBeSelected()
      expect(testRouter.canGoBack()).toBe(false)
    })

    it('volta de outra aba para a primeira habilitada', async () => {
      const rotas = await abrirEmMemoria()

      await fireEvent.press(aba('Perfil'))
      expect(rotas.getPathname()).toBe('/cliente/perfil')

      await act(async () => testRouter.back())

      expect(rotas.getPathname()).toBe('/cliente/agenda')
      expect(testRouter.canGoBack()).toBe(false)
    })

    it('cobre a barra com a tela em pilha e volta para a aba de origem', async () => {
      const rotas = await abrirEmMemoria()
      await fireEvent.press(aba('Perfil'))

      await act(async () => router.push('/cliente/detalhe' as Href))

      expect(screen.getByText('Conteúdo do detalhe')).toBeOnTheScreen()
      expect(abas()).toHaveLength(0)
      expect(testRouter.canGoBack()).toBe(true)

      await act(async () => testRouter.back())

      expect(rotas.getPathname()).toBe('/cliente/perfil')
      expect(abas()).toHaveLength(3)
    })
  })
})
