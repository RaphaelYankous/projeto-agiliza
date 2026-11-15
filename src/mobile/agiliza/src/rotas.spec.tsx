import { renderRouter, screen } from 'expo-router/testing-library'

jest.mock('@/services/conexaoService', () => ({
  enderecoApi: 'http://192.168.0.10:3000/api',
  verificarConexao: jest.fn(() => new Promise(() => {})),
}))

describe('rotas', () => {
  it('abre a tela de conexão pelo endereço que o Expo Go usa', async () => {
    await renderRouter('./src/app', { initialUrl: 'exp://192.168.0.69:8081' })

    expect(screen.getByText('Teste de conexão (provisório)')).toBeOnTheScreen()
  })

  it('não abre a área logada sem login', async () => {
    const rotas = await renderRouter('./src/app', { initialUrl: '/inicio' })

    expect(rotas.getPathname()).toBe('/')
    expect(screen.queryByText('Área logada (provisória)')).not.toBeOnTheScreen()
  })
})
