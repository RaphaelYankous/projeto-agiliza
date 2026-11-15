import { fireEvent, render, screen } from '@testing-library/react-native'
import { AuthContext } from '@/contexts/AuthContext'
import type { Perfil } from '@/services/sessao'
import { Inicio } from './Inicio'

const sairMock = jest.fn()

async function renderizar(perfil: Perfil) {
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
      <Inicio />
    </AuthContext.Provider>,
  )
}

describe('Inicio', () => {
  it.each([
    ['cliente', 'Cliente'],
    ['profissional', 'Profissional'],
    ['gestor', 'Gestor'],
  ] as const)('mostra o perfil %s', async (perfil, rotulo) => {
    await renderizar(perfil)

    expect(screen.getByRole('header', { name: 'Início' })).toBeOnTheScreen()
    expect(screen.getByText(rotulo)).toBeOnTheScreen()
  })

  it('sai ao tocar em "Sair"', async () => {
    await renderizar('cliente')

    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }))

    expect(sairMock).toHaveBeenCalledTimes(1)
  })
})
