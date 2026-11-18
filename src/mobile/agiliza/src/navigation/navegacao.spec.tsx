import { router, Stack, type Href } from 'expo-router'
import { act, fireEvent, renderRouter, screen, testRouter, within } from 'expo-router/testing-library'
import { Text } from 'react-native'
import { lerToken, removerToken, salvarToken } from '@/services/armazenamentoToken'
import { entrar } from '@/services/authService'
import { tokenDoPerfil } from '@/testes/token'
import { LayoutStacks } from './LayoutStacks'
import { LayoutTabs } from './LayoutTabs'
import type { Aba } from './tabs'

jest.mock('@/services/authService', () => {
  const real = jest.requireActual('@/services/authService')
  return { ...real, entrar: jest.fn() }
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
  ['cliente', ['Início', 'Busca', 'Agenda', 'Fidelidade', 'Perfil']],
  ['profissional', ['Início', 'Agenda', 'Horários', 'Bloqueios', 'Perfil']],
  ['gestor', ['Painel', 'Agenda', 'Serviços', 'Fidelidade', 'Perfil']],
] as const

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

async function abrirLogado(perfil: string) {
  tokenGuardado = tokenDoPerfil(perfil)
  const rotas = await renderRouter('./src/app', { initialUrl: '/' })
  await screen.findByRole('heading', { name: 'Perfil' })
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

    it.each(PERFIS)('abre o %s na aba Perfil, destacada e habilitada, sem histórico', async (perfil, rotulos) => {
      const rotas = await abrirLogado(perfil)

      expect(rotas.getPathname()).toBe(`/${perfil}/perfil`)
      expect(aba('Perfil')).toBeSelected()
      expect(aba('Perfil')).toBeEnabled()
      rotulos.filter((rotulo) => rotulo !== 'Perfil').forEach((rotulo) => expect(aba(rotulo)).not.toBeSelected())
      expect(testRouter.canGoBack()).toBe(false)
    })

    it.each(PERFIS)('anuncia como indisponíveis as abas do %s que ainda não têm tela', async (perfil, rotulos) => {
      await abrirLogado(perfil)

      rotulos.filter((rotulo) => rotulo !== 'Perfil').forEach((rotulo) => expect(aba(rotulo)).toBeDisabled())
    })

    it('não muda de tela ao tocar numa aba desabilitada', async () => {
      const rotas = await abrirLogado('cliente')

      await fireEvent.press(aba('Busca'))

      expect(rotas.getPathname()).toBe('/cliente/perfil')
      expect(screen.getByRole('heading', { name: 'Perfil' })).toBeOnTheScreen()
    })

    it('mostra o cabeçalho com o título da aba', async () => {
      await abrirLogado('gestor')

      expect(screen.getByRole('heading', { name: 'Perfil' })).toBeOnTheScreen()
    })

    it('troca as abas ao sair como gestor e entrar como cliente', async () => {
      const rotas = await abrirLogado('gestor')
      jest.mocked(entrar).mockResolvedValue(tokenDoPerfil('cliente'))

      await fireEvent.press(screen.getByRole('button', { name: 'Sair' }))
      await screen.findByRole('header', { name: 'Entrar' })
      await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
      await fireEvent.changeText(screen.getByLabelText('Senha'), 'segredo')
      await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))
      await screen.findByRole('heading', { name: 'Perfil' })

      expect(rotas.getPathname()).toBe('/cliente/perfil')
      expect(rotulosDasAbas()).toEqual(['Início', 'Busca', 'Agenda', 'Fidelidade', 'Perfil'])
      expect(testRouter.canGoBack()).toBe(false)
    })

    it('não abre as abas de outro perfil por link direto', async () => {
      tokenGuardado = tokenDoPerfil('cliente')

      const rotas = await renderRouter('./src/app', { initialUrl: '/gestor/perfil' })
      await screen.findByRole('heading', { name: 'Perfil' })

      expect(rotas.getPathname()).toBe('/cliente/perfil')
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
