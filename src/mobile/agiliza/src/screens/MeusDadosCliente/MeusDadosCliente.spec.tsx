import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library'
import { Text } from 'react-native'
import PerfilRota from '@/app/(logado)/cliente/(tabs)/perfil'
import MeusDadosRota from '@/app/(logado)/cliente/meus-dados'
import { AuthContext } from '@/contexts/AuthContext'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { LayoutTabs } from '@/navigation/LayoutTabs'
import type { Aba } from '@/navigation/tabs'
import { escolherFoto } from '@/services/fotoAparelho'
import {
  ClienteError,
  atualizarMeusDados,
  buscarMeusDados,
  consultarFoto,
  consultarPerfil,
  type DadosCliente,
} from '@/services/perfilClienteService'

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default)
jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/services/fotoAparelho', () => ({ escolherFoto: jest.fn() }))
jest.mock('@/services/perfilClienteService', () => ({
  ...jest.requireActual('@/services/perfilClienteService'),
  consultarPerfil: jest.fn(),
  consultarFoto: jest.fn(),
  buscarMeusDados: jest.fn(),
  atualizarMeusDados: jest.fn(),
}))

const perfilMock = jest.mocked(consultarPerfil)
const fotoMock = jest.mocked(consultarFoto)
const buscarMock = jest.mocked(buscarMeusDados)
const atualizarMock = jest.mocked(atualizarMeusDados)
const escolherFotoMock = jest.mocked(escolherFoto)

const DADOS: DadosCliente = {
  id: 'cli-1',
  nome: 'Camila',
  sobrenome: 'Ferreira',
  email: 'camila@email.com',
  cpf: '52998224725',
  telefone: '31988881001',
}
const FOTO = 'data:image/jpeg;base64,AAA'
const SUCESSO = 'Seus dados foram atualizados.'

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
        sair: jest.fn(),
      }}
    >
      <Slot />
    </AuthContext.Provider>
  )
}

async function abrirPerfil() {
  const rotas = await renderRouter(
    {
      _layout: Raiz,
      'cliente/_layout': LayoutStacks,
      'cliente/(tabs)/_layout': () => <LayoutTabs abas={ABAS} />,
      'cliente/(tabs)/fidelidade': () => <Text>Tela da fidelidade</Text>,
      'cliente/(tabs)/perfil': PerfilRota,
      'cliente/meus-dados': MeusDadosRota,
    },
    { initialUrl: '/cliente/perfil' },
  )
  await screen.findByText('Camila Ferreira')
  return rotas
}

async function tocarMeusDados() {
  await fireEvent.press(screen.getByRole('button', { name: 'Meus dados' }))
}

async function abrirMeusDados() {
  const rotas = await abrirPerfil()
  await tocarMeusDados()
  await screen.findByLabelText('Nome')
  return rotas
}

async function salvar() {
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))
}

function tituloDaPilha() {
  const cabecalhos = screen.container.queryAll((elemento) => elemento.type === 'RNSScreenStackHeaderConfig')
  return cabecalhos.at(-1)?.props.title
}

describe('MeusDadosCliente', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    perfilMock.mockReset().mockResolvedValue({
      id: DADOS.id,
      nome: DADOS.nome,
      sobrenome: DADOS.sobrenome,
      email: DADOS.email,
    })
    fotoMock.mockReset().mockResolvedValue(FOTO)
    buscarMock.mockReset().mockResolvedValue(DADOS)
    atualizarMock.mockReset().mockResolvedValue()
    escolherFotoMock.mockReset()
  })

  it('abre "Meus dados" em pilha pelo perfil, com o título no cabeçalho', async () => {
    const rotas = await abrirMeusDados()

    expect(tituloDaPilha()).toBe('Meus dados')
    expect(rotas.getPathname()).toBe('/cliente/meus-dados')
    expect(testRouter.canGoBack()).toBe(true)
  })

  it('mostra só o indicador enquanto os dados carregam', async () => {
    buscarMock.mockReturnValue(new Promise(() => {}))
    await abrirPerfil()

    await tocarMeusDados()

    expect(await screen.findByLabelText('Carregando seus dados')).toBeOnTheScreen()
    expect(screen.queryByLabelText('Nome')).not.toBeOnTheScreen()
  })

  it.each([
    [new ClienteError('Cadastro de cliente não encontrado.'), 'Cadastro de cliente não encontrado.'],
    [
      new ClienteError('Não foi possível carregar seus dados. Verifique sua conexão e tente novamente.'),
      'Não foi possível carregar seus dados. Verifique sua conexão e tente novamente.',
    ],
    [new Error('falhou'), 'Não foi possível carregar seus dados. Tente novamente mais tarde.'],
  ])('mostra só o alerta quando a carga falha (%s)', async (falha, mensagem) => {
    buscarMock.mockRejectedValue(falha)
    await abrirPerfil()

    await tocarMeusDados()

    expect(await screen.findByRole('alert')).toHaveTextContent(mensagem)
    expect(screen.queryByLabelText('Nome')).not.toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Salvar alterações' })).not.toBeOnTheScreen()
  })

  it('preenche o formulário com os dados e a foto do cliente', async () => {
    await abrirMeusDados()

    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Camila')
    expect(screen.getByLabelText('Sobrenome')).toHaveDisplayValue('Ferreira')
    expect(screen.getByLabelText('E-mail')).toHaveDisplayValue('camila@email.com')
    expect(screen.getByLabelText('CPF')).toHaveDisplayValue('529.982.247-25')
    expect(screen.getByLabelText('CPF')).toBeDisabled()
    expect(screen.getByLabelText('Telefone')).toHaveDisplayValue('(31) 98888-1001')
    expect(screen.getByRole('image', { name: 'Foto atual' })).toBeOnTheScreen()
  })

  it('abre o formulário com as iniciais quando a foto não carrega', async () => {
    fotoMock.mockRejectedValue(new Error('falhou'))
    await abrirMeusDados()

    expect(screen.getAllByText('CF').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: 'Escolher foto' })).toBeOnTheScreen()
  })

  it('salva e volta ao perfil atualizado, com o aviso de sucesso e sem "Meus dados" no histórico', async () => {
    const rotas = await abrirMeusDados()
    perfilMock.mockResolvedValue({ id: 'cli-1', nome: 'Camila', sobrenome: 'Ferreira', email: 'camila.nova@email.com' })
    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'camila.nova@email.com')

    await salvar()

    expect(atualizarMock).toHaveBeenCalledWith('cli-1', {
      nome: 'Camila',
      sobrenome: 'Ferreira',
      email: 'camila.nova@email.com',
      telefone: '(31) 98888-1001',
      foto: undefined,
    })
    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
    expect(await screen.findByText('camila.nova@email.com')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/perfil')

    await act(async () => testRouter.back())

    expect(rotas.getPathname()).not.toBe('/cliente/meus-dados')
  })

  it('envia a foto nova escolhida', async () => {
    await abrirMeusDados()
    escolherFotoMock.mockResolvedValueOnce({ tipo: 'foto', foto: { uri: 'file:///nova.jpg' } })
    await fireEvent.press(screen.getByRole('button', { name: 'Trocar foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

    await salvar()

    expect(atualizarMock).toHaveBeenCalledWith('cli-1', expect.objectContaining({ foto: { uri: 'file:///nova.jpg' } }))
    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
  })

  it('tira o aviso de sucesso ao sair da aba Perfil', async () => {
    await abrirMeusDados()
    await salvar()
    await screen.findByText(SUCESSO)

    await fireEvent.press(screen.getByLabelText(/^Fidelidade, tab, /))
    await screen.findByText('Tela da fidelidade')
    await fireEvent.press(screen.getByLabelText(/^Perfil, tab, /))

    await screen.findByText('Camila Ferreira')
    expect(screen.queryByText(SUCESSO)).not.toBeOnTheScreen()
  })

  it('continua na tela, com o erro, quando o servidor recusa', async () => {
    atualizarMock.mockRejectedValue(new ClienteError('Este e-mail já está em uso por outro usuário.', 'email'))
    const rotas = await abrirMeusDados()

    await salvar()

    expect(await screen.findByText('Este e-mail já está em uso por outro usuário.')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/cliente/meus-dados')
  })

  it('descarta as alterações ao voltar, sem salvar', async () => {
    const rotas = await abrirMeusDados()
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Outra')

    await act(async () => testRouter.back())

    expect(rotas.getPathname()).toBe('/cliente/perfil')
    expect(await screen.findByText('Camila Ferreira')).toBeOnTheScreen()
    expect(screen.queryByText(SUCESSO)).not.toBeOnTheScreen()
    expect(atualizarMock).not.toHaveBeenCalled()
  })
})
