import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library'
import { Text } from 'react-native'
import PerfilRota from '@/app/(logado)/cliente/(tabs)/perfil'
import { AuthContext } from '@/contexts/AuthContext'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { LayoutTabs } from '@/navigation/LayoutTabs'
import type { Aba } from '@/navigation/tabs'
import { consultarFoto, consultarPerfil, type PerfilCliente as DadosPerfil } from '@/services/perfilClienteService'

jest.mock('@/services/perfilClienteService', () => ({
  ...jest.requireActual('@/services/perfilClienteService'),
  consultarPerfil: jest.fn(),
  consultarFoto: jest.fn(),
}))

const perfilMock = jest.mocked(consultarPerfil)
const fotoMock = jest.mocked(consultarFoto)
const sair = jest.fn()

const PERFIL: DadosPerfil = { id: 'cli-1', nome: 'Camila', sobrenome: 'Ferreira', email: 'camila@email.com' }
const FOTO = 'data:image/jpeg;base64,AAA'
const ERRO_CARGA = 'Não foi possível carregar seu perfil. Verifique sua conexão e tente novamente.'

const ABAS: Aba[] = [
  { rota: 'fidelidade', rotulo: 'Fidelidade', icone: 'presente', habilitada: true },
  { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true },
]

function Raiz() {
  const { Slot } = jest.requireActual('expo-router')
  return (
    <AuthContext.Provider
      value={{
        usuario: { email: 'camila@email.com', perfil: 'cliente' },
        carregando: false,
        sessaoExpirada: false,
        entrar: jest.fn(),
        sair,
      }}
    >
      <Slot />
    </AuthContext.Provider>
  )
}

async function abrir() {
  return renderRouter(
    {
      _layout: Raiz,
      'cliente/_layout': LayoutStacks,
      'cliente/(tabs)/_layout': () => <LayoutTabs abas={ABAS} />,
      'cliente/(tabs)/fidelidade': () => <Text>Tela da fidelidade</Text>,
      'cliente/(tabs)/perfil': PerfilRota,
      'cliente/meus-dados': () => <Text>Tela de meus dados</Text>,
      'cliente/fale-conosco': () => <Text>Tela do fale conosco</Text>,
    },
    { initialUrl: '/cliente/perfil' },
  )
}

async function abrirCarregado() {
  const rotas = await abrir()
  await screen.findByText('Camila Ferreira')
  return rotas
}

async function puxar() {
  await act(async () => {
    screen.getByTestId('perfil-cliente').props.refreshControl.props.onRefresh()
  })
}

describe('PerfilCliente', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    perfilMock.mockReset().mockResolvedValue(PERFIL)
    fotoMock.mockReset().mockResolvedValue(null)
  })

  it('mostra só o indicador enquanto o perfil carrega, mas permite pedir ajuda e sair', async () => {
    perfilMock.mockReturnValue(new Promise(() => {}))
    await abrir()

    expect(screen.getByLabelText('Carregando perfil')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Meus dados' })).not.toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Ajuda' })).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }))
    expect(sair).toHaveBeenCalledTimes(1)
  })

  it('mostra as iniciais, o nome, o e-mail e as opções da conta', async () => {
    await abrirCarregado()

    expect(screen.getByText('CF')).toBeOnTheScreen()
    expect(screen.getByText('camila@email.com')).toBeOnTheScreen()
    expect(screen.getByRole('header', { name: 'Configurações da conta' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Meus dados' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Ajuda' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Sair' })).toBeOnTheScreen()
    expect(screen.queryByLabelText('Carregando perfil')).not.toBeOnTheScreen()
  })

  it.each([['Pontos de fidelidade'], ['Formas de pagamento'], ['Notificações'], ['Convidar amigos']])(
    'não mostra "%s"',
    async (texto) => {
      await abrirCarregado()

      expect(screen.queryByText(new RegExp(texto))).not.toBeOnTheScreen()
    },
  )

  it('mostra a foto do cliente quando ela existe', async () => {
    fotoMock.mockResolvedValue(FOTO)
    await abrirCarregado()

    expect(screen.getByRole('image', { name: 'Sua foto de perfil' })).toBeOnTheScreen()
    expect(screen.queryByText('CF')).not.toBeOnTheScreen()
  })

  it('mostra as iniciais, sem alerta, quando só a foto falha', async () => {
    fotoMock.mockRejectedValue(new Error('falhou'))
    await abrirCarregado()

    expect(screen.getByText('CF')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('mostra o erro com "Tentar novamente" quando o perfil não carrega, e recupera na nova tentativa', async () => {
    perfilMock.mockRejectedValueOnce(new Error('falhou'))
    await abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.getByRole('button', { name: 'Sair' })).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Camila Ferreira')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).not.toBeOnTheScreen()
  })

  it('atualiza os dados ao puxar a tela para baixo', async () => {
    await abrirCarregado()
    perfilMock.mockResolvedValue({ ...PERFIL, nome: 'Camila Maria' })
    fotoMock.mockResolvedValue(FOTO)

    await puxar()

    expect(await screen.findByText('Camila Maria Ferreira')).toBeOnTheScreen()
    expect(screen.getByRole('image', { name: 'Sua foto de perfil' })).toBeOnTheScreen()
  })

  it('mantém os dados com o alerta quando uma recarga falha', async () => {
    await abrirCarregado()
    perfilMock.mockRejectedValue(new Error('falhou'))

    await puxar()

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.getByText('Camila Ferreira')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).not.toBeOnTheScreen()
  })

  it('recarrega ao voltar para a aba', async () => {
    await abrirCarregado()
    perfilMock.mockResolvedValue({ ...PERFIL, email: 'camila.nova@email.com' })

    await fireEvent.press(screen.getByLabelText(/^Fidelidade, tab, /))
    await screen.findByText('Tela da fidelidade')
    await fireEvent.press(screen.getByLabelText(/^Perfil, tab, /))

    expect(await screen.findByText('camila.nova@email.com')).toBeOnTheScreen()
  })

  it('abre "Meus dados" em pilha, com o voltar para o perfil', async () => {
    const rotas = await abrirCarregado()

    await fireEvent.press(screen.getByRole('button', { name: 'Meus dados' }))

    expect(await screen.findByText('Tela de meus dados')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/meus-dados')
    expect(testRouter.canGoBack()).toBe(true)
  })

  it('abre o Fale Conosco em pilha pela opção "Ajuda"', async () => {
    const rotas = await abrirCarregado()

    await fireEvent.press(screen.getByRole('button', { name: 'Ajuda' }))

    expect(await screen.findByText('Tela do fale conosco')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/fale-conosco')
    expect(testRouter.canGoBack()).toBe(true)
  })
})
