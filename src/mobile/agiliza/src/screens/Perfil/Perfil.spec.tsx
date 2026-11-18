import { fireEvent, render, screen } from '@testing-library/react-native'
import { AuthContext } from '@/contexts/AuthContext'
import type { Perfil as PerfilUsuario } from '@/services/sessao'
import { Perfil } from './Perfil'

const sairMock = jest.fn()

async function renderizar(perfil: PerfilUsuario) {
  await render(
    <AuthContext.Provider
      value={{
        usuario: { email: 'ana@exemplo.com', perfil },
        carregando: false,
        sessaoExpirada: false,
        entrar: jest.fn(),
        sair: sairMock,
      }}
    >
      <Perfil />
    </AuthContext.Provider>,
  )
}

describe('Perfil', () => {
  it.each([
    ['cliente', 'Cliente'],
    ['profissional', 'Profissional'],
    ['gestor', 'Gestor'],
  ] as const)('mostra o perfil %s', async (perfil, rotulo) => {
    await renderizar(perfil)

    expect(screen.getByText(rotulo)).toBeOnTheScreen()
  })

  it('sai ao tocar em "Sair"', async () => {
    await renderizar('cliente')

    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }))

    expect(sairMock).toHaveBeenCalledTimes(1)
  })
})
