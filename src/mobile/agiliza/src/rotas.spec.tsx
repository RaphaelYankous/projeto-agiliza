import { renderRouter, screen } from 'expo-router/testing-library'

describe('rotas', () => {
  it('abre a tela de login pelo endereço que o Expo Go usa', async () => {
    await renderRouter('./src/app', { initialUrl: 'exp://192.168.0.69:8081' })

    expect(screen.getByRole('header', { name: 'Entrar' })).toBeOnTheScreen()
    expect(screen.queryByText('Teste de conexão (provisório)')).not.toBeOnTheScreen()
  })

  it('não abre a área logada sem login', async () => {
    const rotas = await renderRouter('./src/app', { initialUrl: '/inicio' })

    expect(rotas.getPathname()).toBe('/')
    expect(screen.queryByText('Área logada (provisória)')).not.toBeOnTheScreen()
  })
})
