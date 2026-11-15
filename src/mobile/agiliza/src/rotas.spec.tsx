import { fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library'
import { entrar } from '@/services/authService'
import { tokenDoPerfil } from '@/testes/token'

jest.mock('@/services/authService', () => {
  const real = jest.requireActual('@/services/authService')
  return { ...real, entrar: jest.fn() }
})

const entrarMock = jest.mocked(entrar)

async function fazerLogin() {
  await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
  await fireEvent.changeText(screen.getByLabelText('Senha'), 'segredo')
  await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))
  await screen.findByRole('header', { name: 'Início' })
}

describe('rotas', () => {
  beforeEach(() => {
    entrarMock.mockReset()
  })

  it('abre a tela de login pelo endereço que o Expo Go usa', async () => {
    await renderRouter('./src/app', { initialUrl: 'exp://192.168.0.69:8081' })

    expect(screen.getByRole('header', { name: 'Entrar' })).toBeOnTheScreen()
  })

  it('não abre a tela inicial sem login, nem por link direto', async () => {
    const rotas = await renderRouter('./src/app', { initialUrl: '/inicio' })

    expect(rotas.getPathname()).toBe('/')
    expect(screen.queryByRole('header', { name: 'Início' })).not.toBeOnTheScreen()
  })

  it.each([
    ['cliente', 'Cliente'],
    ['profissional', 'Profissional'],
    ['gestor', 'Gestor'],
  ])('entra como %s e abre a tela inicial sem a tela de login no histórico', async (perfil, rotulo) => {
    entrarMock.mockResolvedValue(tokenDoPerfil(perfil))
    const rotas = await renderRouter('./src/app', { initialUrl: '/' })

    await fazerLogin()

    expect(rotas.getPathname()).toBe('/inicio')
    expect(screen.getByText(rotulo)).toBeOnTheScreen()
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('sai sem confirmação e não deixa a tela inicial no histórico', async () => {
    entrarMock.mockResolvedValue(tokenDoPerfil('cliente'))
    const rotas = await renderRouter('./src/app', { initialUrl: '/' })
    await fazerLogin()

    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }))

    expect(await screen.findByRole('header', { name: 'Entrar' })).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/')
    expect(testRouter.canGoBack()).toBe(false)
  })
})
