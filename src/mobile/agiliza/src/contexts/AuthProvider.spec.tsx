import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { AppState, Pressable, Text, type AppStateStatus } from 'react-native'
import { api } from '@/services/api'
import { lerToken, removerToken, salvarToken } from '@/services/armazenamentoToken'
import { respondendo } from '@/testes/api'
import { criarToken, tokenDoPerfil } from '@/testes/token'
import { useAuth } from './AuthContext'
import { AuthProvider } from './AuthProvider'

jest.mock('@/services/armazenamentoToken', () => ({
  lerToken: jest.fn(),
  salvarToken: jest.fn(),
  removerToken: jest.fn(),
}))

const lerTokenMock = jest.mocked(lerToken)
const salvarTokenMock = jest.mocked(salvarToken)
const removerTokenMock = jest.mocked(removerToken)
const resultados: boolean[] = []

function Consumidor({ token }: { token: string }) {
  const { usuario, carregando, sessaoExpirada, entrar, sair } = useAuth()
  if (carregando) return <Text>carregando</Text>
  return (
    <>
      <Text>{usuario ? `${usuario.email} ${usuario.perfil}` : 'deslogado'}</Text>
      {sessaoExpirada && <Text>sessão expirada</Text>}
      <Pressable accessibilityRole="button" onPress={async () => resultados.push(await entrar(token))}>
        <Text>entrar</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={sair}>
        <Text>sair</Text>
      </Pressable>
    </>
  )
}

async function renderizar(token = tokenDoPerfil('cliente')) {
  await render(
    <AuthProvider>
      <Consumidor token={token} />
    </AuthProvider>,
  )
  await screen.findByRole('button', { name: 'entrar' })
}

async function voltarAoApp() {
  const chamadas = jest.mocked(AppState.addEventListener).mock.calls
  const ouvintes = chamadas.filter(([evento]) => evento === 'change').map(([, ouvinte]) => ouvinte)
  await act(async () => {
    ouvintes.forEach((ouvinte) => (ouvinte as (estado: AppStateStatus) => void)('active'))
  })
}

function tokenVencido() {
  return criarToken({ email: 'ana@exemplo.com', role: 'cliente', exp: Math.floor(Date.now() / 1000) - 60 })
}

describe('AuthProvider', () => {
  beforeEach(() => {
    resultados.length = 0
    jest.clearAllMocks()
    lerTokenMock.mockResolvedValue(null)
    salvarTokenMock.mockResolvedValue()
    removerTokenMock.mockResolvedValue()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('espera a leitura do token antes de decidir a sessão', async () => {
    lerTokenMock.mockReturnValue(new Promise(() => {}))
    await render(
      <AuthProvider>
        <Consumidor token="" />
      </AuthProvider>,
    )

    expect(screen.getByText('carregando')).toBeOnTheScreen()
  })

  it('começa sem usuário quando não há token guardado', async () => {
    await renderizar()

    expect(screen.getByText('deslogado')).toBeOnTheScreen()
    expect(screen.queryByText('sessão expirada')).not.toBeOnTheScreen()
  })

  it('restaura a sessão com o token guardado ainda válido', async () => {
    lerTokenMock.mockResolvedValue(tokenDoPerfil('profissional'))

    await renderizar()

    expect(screen.getByText('ana@exemplo.com profissional')).toBeOnTheScreen()
  })

  it.each([
    ['vencido', tokenVencido()],
    ['ilegível', 'token-quebrado'],
  ])('apaga o token guardado %s e marca a sessão expirada', async (_, token) => {
    lerTokenMock.mockResolvedValue(token)

    await renderizar()

    expect(screen.getByText('deslogado')).toBeOnTheScreen()
    expect(screen.getByText('sessão expirada')).toBeOnTheScreen()
    expect(removerTokenMock).toHaveBeenCalled()
  })

  it('entra salvando o token e sai apagando o token', async () => {
    const token = tokenDoPerfil('gestor')
    await renderizar(token)

    await fireEvent.press(screen.getByRole('button', { name: 'entrar' }))
    expect(resultados).toEqual([true])
    expect(salvarTokenMock).toHaveBeenCalledWith(token)
    expect(screen.getByText('ana@exemplo.com gestor')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'sair' }))
    expect(removerTokenMock).toHaveBeenCalled()
    expect(screen.getByText('deslogado')).toBeOnTheScreen()
    expect(screen.queryByText('sessão expirada')).not.toBeOnTheScreen()
  })

  it('não entra com um token ilegível', async () => {
    await renderizar('token-quebrado')

    await fireEvent.press(screen.getByRole('button', { name: 'entrar' }))
    expect(resultados).toEqual([false])
    expect(salvarTokenMock).not.toHaveBeenCalled()
    expect(screen.getByText('deslogado')).toBeOnTheScreen()
  })

  it('expira a sessão ao voltar ao app depois do vencimento do token', async () => {
    lerTokenMock.mockResolvedValue(tokenDoPerfil('cliente'))
    await renderizar()

    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 2 * 60 * 60 * 1000)
    await voltarAoApp()

    expect(screen.getByText('deslogado')).toBeOnTheScreen()
    expect(screen.getByText('sessão expirada')).toBeOnTheScreen()
    expect(removerTokenMock).toHaveBeenCalled()
  })

  it('mantém a sessão ao voltar ao app com o token válido', async () => {
    lerTokenMock.mockResolvedValue(tokenDoPerfil('cliente'))
    await renderizar()

    await voltarAoApp()

    expect(screen.getByText('ana@exemplo.com cliente')).toBeOnTheScreen()
  })

  it('expira a sessão numa resposta 401 de uma chamada autenticada', async () => {
    lerTokenMock.mockResolvedValue(tokenDoPerfil('cliente'))
    await renderizar()

    await act(async () => {
      await api.get('/agendamentos', { adapter: respondendo(401) }).catch(() => {})
    })

    expect(screen.getByText('deslogado')).toBeOnTheScreen()
    expect(screen.getByText('sessão expirada')).toBeOnTheScreen()
  })

  it('lança erro fora do provider', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    await expect(render(<Consumidor token="" />)).rejects.toThrow(
      'useAuth precisa ser usado dentro do AuthProvider.',
    )
  })
})
