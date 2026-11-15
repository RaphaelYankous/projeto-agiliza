import { fireEvent, render, screen } from '@testing-library/react-native'
import { Pressable, Text } from 'react-native'
import { tokenDoPerfil } from '@/testes/token'
import { useAuth } from './AuthContext'
import { AuthProvider } from './AuthProvider'

const resultados: boolean[] = []

function Consumidor({ token }: { token: string }) {
  const { usuario, entrar, sair } = useAuth()
  return (
    <>
      <Text>{usuario ? `${usuario.email} ${usuario.perfil}` : 'deslogado'}</Text>
      <Pressable accessibilityRole="button" onPress={() => resultados.push(entrar(token))}>
        <Text>entrar</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={sair}>
        <Text>sair</Text>
      </Pressable>
    </>
  )
}

async function renderizar(token: string) {
  await render(
    <AuthProvider>
      <Consumidor token={token} />
    </AuthProvider>,
  )
}

describe('AuthProvider', () => {
  beforeEach(() => {
    resultados.length = 0
  })

  it('começa sem usuário', async () => {
    await renderizar(tokenDoPerfil('cliente'))

    expect(screen.getByText('deslogado')).toBeOnTheScreen()
  })

  it('entra com um token válido e sai', async () => {
    await renderizar(tokenDoPerfil('gestor'))

    await fireEvent.press(screen.getByRole('button', { name: 'entrar' }))
    expect(resultados).toEqual([true])
    expect(screen.getByText('ana@exemplo.com gestor')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'sair' }))
    expect(screen.getByText('deslogado')).toBeOnTheScreen()
  })

  it('não entra com um token ilegível', async () => {
    await renderizar('token-quebrado')

    await fireEvent.press(screen.getByRole('button', { name: 'entrar' }))
    expect(resultados).toEqual([false])
    expect(screen.getByText('deslogado')).toBeOnTheScreen()
  })

  it('lança erro fora do provider', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    await expect(render(<Consumidor token="" />)).rejects.toThrow(
      'useAuth precisa ser usado dentro do AuthProvider.',
    )
  })
})
