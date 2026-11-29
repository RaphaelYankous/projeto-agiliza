import { fireEvent, render, screen } from '@testing-library/react-native'
import { router } from 'expo-router'
import { AuthContext } from '@/contexts/AuthContext'
import { buscarMeuEstabelecimento } from '@/services/estabelecimentoService'
import { consultarFotoPerfil, consultarPerfilGestor } from '@/services/perfilGestorService'
import { PerfilGestor } from './PerfilGestor'

jest.mock('expo-router', () => {
  const real = jest.requireActual('expo-router')
  return { ...real, router: { ...real.router, push: jest.fn() } }
})

jest.mock('@/services/estabelecimentoService', () => ({
  buscarMeuEstabelecimento: jest.fn(),
}))

jest.mock('@/services/perfilGestorService', () => ({
  consultarFotoPerfil: jest.fn(),
  consultarPerfilGestor: jest.fn(),
}))

const sairMock = jest.fn()

describe('PerfilGestor', () => {
  function renderizar() {
    return render(
      <AuthContext.Provider
        value={{
          usuario: { email: 'ana@exemplo.com', perfil: 'gestor' },
          carregando: false,
          sessaoExpirada: false,
          entrar: jest.fn(),
          sair: sairMock,
        }}
      >
        <PerfilGestor />
      </AuthContext.Provider>,
    )
  }

  beforeEach(() => {
    jest.mocked(consultarPerfilGestor).mockResolvedValue({
      id: 'gestor-1',
      nome: 'Ana',
      sobrenome: 'Silva',
      email: 'ana@exemplo.com',
      cpf: '123.456.789-00',
      telefone: '(31) 99999-9999',
    })
    jest.mocked(buscarMeuEstabelecimento).mockResolvedValue({
      id: 'est-1',
      nome: 'Salão Bela',
      fidelidade: false,
    })
    jest.mocked(consultarFotoPerfil).mockResolvedValue(null)
  })

  it('mostra os dados do gestor e as opções do perfil', async () => {
    await renderizar()

    expect(await screen.findByText('Ana Silva')).toBeOnTheScreen()
    expect(screen.getByText('ana@exemplo.com')).toBeOnTheScreen()
    expect(screen.getByText('Salão Bela')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Meus dados' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Ajuda' })).toBeOnTheScreen()
  })

  it('abre os dados do gestor ao tocar em "Meus dados"', async () => {
    await renderizar()

    await fireEvent.press(await screen.findByRole('button', { name: 'Meus dados' }))

    expect(router.push).toHaveBeenCalledWith('/gestor/meus-dados')
  })

  it('abre o Fale Conosco do gestor ao tocar em "Ajuda"', async () => {
    await renderizar()

    await fireEvent.press(await screen.findByRole('button', { name: 'Ajuda' }))

    expect(router.push).toHaveBeenCalledWith('/gestor/fale-conosco')
  })

  it('encerra a sessão ao tocar em "Sair"', async () => {
    await renderizar()

    await fireEvent.press(await screen.findByRole('button', { name: 'Sair' }))

    expect(sairMock).toHaveBeenCalledTimes(1)
  })

  it('mostra a foto do gestor quando disponível', async () => {
    jest.mocked(consultarFotoPerfil).mockResolvedValue('data:image/png;base64,foto')

    await renderizar()

    expect(await screen.findByTestId('foto-perfil')).toHaveProp('source', [
      { uri: 'data:image/png;base64,foto' },
    ])
  })
})
