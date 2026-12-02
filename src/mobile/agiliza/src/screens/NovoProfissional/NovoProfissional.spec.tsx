import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library'
import { Text } from 'react-native'
import Profissionais from '@/app/(logado)/gestor/profissionais'
import NovoProfissionalRota from '@/app/(logado)/gestor/profissionais/novo'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { buscarMeuEstabelecimento, listarServicos, type Servico } from '@/services/estabelecimentoService'
import { escolherFoto } from '@/services/fotoAparelho'
import {
  ProfissionalError,
  cadastrarProfissional,
  enviarFotoProfissional,
  listarProfissionais,
  type ProfissionalDaLista,
} from '@/services/profissionaisService'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/services/fotoAparelho', () => ({ escolherFoto: jest.fn() }))

jest.mock('@/services/estabelecimentoService', () => ({
  buscarMeuEstabelecimento: jest.fn(),
  listarServicos: jest.fn(),
}))

jest.mock('@/services/profissionaisService', () => {
  const real = jest.requireActual('@/services/profissionaisService')
  return {
    ...real,
    listarProfissionais: jest.fn(),
    cadastrarProfissional: jest.fn(),
    enviarFotoProfissional: jest.fn(),
  }
})

const listarProfissionaisMock = jest.mocked(listarProfissionais)
const cadastrarMock = jest.mocked(cadastrarProfissional)
const enviarFotoMock = jest.mocked(enviarFotoProfissional)
const escolherFotoMock = jest.mocked(escolherFoto)

const SERVICOS: Servico[] = [{ id: 'srv-1', nome: 'Corte feminino', preco: 8000 }]
const CARLA: ProfissionalDaLista = {
  id: 'prof-9',
  nome: 'Carla',
  sobrenome: 'Mendes',
  email: 'carla.mendes@email.com',
  foto: null,
  servicos: [{ id: 'srv-1', nome: 'Corte feminino' }],
  temHorarios: false,
}
const SUCESSO = 'Profissional Carla Mendes cadastrado com sucesso.'
const SUCESSO_SEM_FOTO =
  'Profissional Carla Mendes cadastrado com sucesso, mas a foto não foi salva. Envie a foto pela edição do profissional.'

async function abrirLista() {
  const rotas = await renderRouter(
    {
      'gestor/_layout': LayoutStacks,
      'gestor/(tabs)/_layout': () => <Text>Abas</Text>,
      'gestor/profissionais/index': Profissionais,
      'gestor/profissionais/novo': NovoProfissionalRota,
    },
    { initialUrl: '/gestor/profissionais' },
  )
  await screen.findByText('Nenhum profissional cadastrado')
  return rotas
}

async function abrirFormulario() {
  const rotas = await abrirLista()
  await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar profissional' }))
  await screen.findByText('Serviços')
  return rotas
}

async function preencherEEnviar() {
  const valores: Record<string, string> = {
    Nome: ' Carla ',
    Sobrenome: 'Mendes ',
    'E-mail': 'carla.mendes@email.com',
    CPF: '52998224725',
    Telefone: '31988881001',
    'Senha de acesso': 'segredo1',
  }
  for (const [rotulo, valor] of Object.entries(valores)) {
    await fireEvent.changeText(screen.getByLabelText(rotulo), valor)
  }
  await fireEvent.press(screen.getByRole('checkbox', { name: /Corte feminino/ }))
  await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar profissional' }))
}

async function escolherDaGaleria() {
  escolherFotoMock.mockResolvedValueOnce({ tipo: 'foto', foto: { uri: 'file:///carla.jpg' } })
  await fireEvent.press(screen.getByRole('button', { name: 'Escolher foto' }))
  await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))
}

function tituloDaPilha() {
  const cabecalhos = screen.container.queryAll((elemento) => elemento.type === 'RNSScreenStackHeaderConfig')
  return cabecalhos.at(-1)?.props.title
}

describe('NovoProfissional', () => {
  beforeEach(() => {
    jest.mocked(buscarMeuEstabelecimento).mockResolvedValue({ id: 'est-1', fidelidade: true })
    jest.mocked(listarServicos).mockResolvedValue(SERVICOS)
    listarProfissionaisMock.mockReset()
    listarProfissionaisMock.mockResolvedValue([])
    cadastrarMock.mockReset()
    cadastrarMock.mockResolvedValue('prof-9')
    enviarFotoMock.mockReset()
    enviarFotoMock.mockResolvedValue()
    escolherFotoMock.mockReset()
  })

  it('abre Novo profissional em pilha pela lista e volta à lista', async () => {
    const rotas = await abrirFormulario()

    expect(tituloDaPilha()).toBe('Novo profissional')
    expect(rotas.getPathname()).toBe('/gestor/profissionais/novo')
    expect(jest.mocked(listarServicos)).toHaveBeenLastCalledWith('est-1')
    expect(testRouter.canGoBack()).toBe(true)

    await act(async () => testRouter.back())

    expect(rotas.getPathname()).toBe('/gestor/profissionais')
  })

  it('descarta o formulário ao voltar, sem enviar nem pedir confirmação', async () => {
    const rotas = await abrirFormulario()
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Carla')

    await act(async () => testRouter.back())

    expect(rotas.getPathname()).toBe('/gestor/profissionais')
    expect(await screen.findByText('Nenhum profissional cadastrado')).toBeOnTheScreen()
    expect(screen.queryByLabelText('Nome')).not.toBeOnTheScreen()
    expect(cadastrarMock).not.toHaveBeenCalled()
  })

  it('cadastra sem foto e volta à lista atualizada com a mensagem de sucesso', async () => {
    const rotas = await abrirFormulario()
    listarProfissionaisMock.mockResolvedValue([CARLA])

    await preencherEEnviar()

    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
    expect(await screen.findByText('Carla Mendes')).toBeOnTheScreen()
    expect(cadastrarMock).toHaveBeenCalledWith('est-1', expect.objectContaining({ nome: ' Carla ', servicoIds: ['srv-1'] }))
    expect(enviarFotoMock).not.toHaveBeenCalled()
    expect(listarProfissionaisMock).toHaveBeenCalledTimes(2)
    expect(rotas.getPathname()).toBe('/gestor/profissionais')
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('envia a foto depois do cadastro', async () => {
    await abrirFormulario()
    await escolherDaGaleria()

    await preencherEEnviar()

    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
    expect(enviarFotoMock).toHaveBeenCalledWith('est-1', 'prof-9', { uri: 'file:///carla.jpg' })
  })

  it('mantém o cadastro e avisa quando a foto não é salva', async () => {
    enviarFotoMock.mockRejectedValue(new ProfissionalError('falhou'))
    await abrirFormulario()
    await escolherDaGaleria()

    await preencherEEnviar()

    expect(await screen.findByText(SUCESSO_SEM_FOTO)).toBeOnTheScreen()
  })

  it('fica no formulário quando o cadastro falha', async () => {
    cadastrarMock.mockRejectedValue(new ProfissionalError('Este e-mail já está cadastrado.', 'email'))
    const rotas = await abrirFormulario()

    await preencherEEnviar()

    expect(await screen.findByText('Este e-mail já está cadastrado.')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/gestor/profissionais/novo')
    expect(enviarFotoMock).not.toHaveBeenCalled()
  })
})
