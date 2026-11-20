import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library'
import { Text } from 'react-native'
import Profissionais from '@/app/(logado)/gestor/profissionais'
import EditarProfissionalRota from '@/app/(logado)/gestor/profissionais/[id]'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { buscarMeuEstabelecimento, listarServicos, type Servico } from '@/services/estabelecimentoService'
import { escolherFoto } from '@/services/fotoAparelho'
import {
  ProfissionalError,
  atualizarProfissional,
  buscarProfissional,
  enviarFotoProfissional,
  listarProfissionais,
  type ProfissionalDaLista,
  type ProfissionalDetalhe,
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
    buscarProfissional: jest.fn(),
    atualizarProfissional: jest.fn(),
    enviarFotoProfissional: jest.fn(),
  }
})

const listarProfissionaisMock = jest.mocked(listarProfissionais)
const buscarMock = jest.mocked(buscarProfissional)
const atualizarMock = jest.mocked(atualizarProfissional)
const enviarFotoMock = jest.mocked(enviarFotoProfissional)
const escolherFotoMock = jest.mocked(escolherFoto)

const SERVICOS: Servico[] = [
  { id: 'srv-1', nome: 'Corte feminino', preco: 8000 },
  { id: 'srv-2', nome: 'Escova', preco: 5000 },
]
const NA_LISTA: ProfissionalDaLista = {
  id: 'prof-1',
  nome: 'Carla',
  sobrenome: 'Mendes',
  email: 'carla.mendes@email.com',
  foto: 'https://cdn.agiliza.dev/carla.jpg',
  servicos: [{ id: 'srv-2', nome: 'Escova' }],
  temHorarios: true,
}
const DETALHE: ProfissionalDetalhe = {
  id: 'prof-1',
  nome: 'Carla',
  sobrenome: 'Mendes',
  email: 'carla.mendes@email.com',
  cpf: '52998224725',
  telefone: '31988881001',
  foto: 'https://cdn.agiliza.dev/carla.jpg',
  servicos: [{ id: 'srv-2', nome: 'Escova' }],
}
const SUCESSO = 'Profissional Carla Mendes atualizado com sucesso.'
const SUCESSO_SEM_FOTO = 'Dados de Carla Mendes salvos, mas a foto não foi salva. Tente enviar a foto de novo.'

async function abrirLista() {
  const rotas = await renderRouter(
    {
      'gestor/_layout': LayoutStacks,
      'gestor/(tabs)/_layout': () => <Text>Abas</Text>,
      'gestor/profissionais/index': Profissionais,
      'gestor/profissionais/[id]': EditarProfissionalRota,
    },
    { initialUrl: '/gestor/profissionais' },
  )
  await screen.findByText('Carla Mendes')
  return rotas
}

async function tocarEditar() {
  await fireEvent.press(screen.getByRole('button', { name: 'Editar Carla Mendes' }))
}

async function abrirEdicao() {
  const rotas = await abrirLista()
  await tocarEditar()
  await screen.findByText('Serviços')
  return rotas
}

async function salvar() {
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))
}

async function escolherDaGaleria() {
  escolherFotoMock.mockResolvedValueOnce({ tipo: 'foto', foto: { uri: 'file:///nova.jpg' } })
  await fireEvent.press(screen.getByRole('button', { name: 'Trocar foto' }))
  await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))
}

function tituloDaPilha() {
  const cabecalhos = screen.container.queryAll((elemento) => elemento.type === 'RNSScreenStackHeaderConfig')
  return cabecalhos.at(-1)?.props.title
}

describe('EditarProfissional', () => {
  beforeEach(() => {
    jest.mocked(buscarMeuEstabelecimento).mockResolvedValue({ id: 'est-1', fidelidade: true })
    jest.mocked(listarServicos).mockResolvedValue(SERVICOS)
    listarProfissionaisMock.mockReset()
    listarProfissionaisMock.mockResolvedValue([NA_LISTA])
    buscarMock.mockReset()
    buscarMock.mockResolvedValue(DETALHE)
    atualizarMock.mockReset()
    atualizarMock.mockResolvedValue()
    enviarFotoMock.mockReset()
    enviarFotoMock.mockResolvedValue()
    escolherFotoMock.mockReset()
  })

  it('abre Editar profissional em pilha pela lista e busca o profissional do estabelecimento', async () => {
    const rotas = await abrirEdicao()

    expect(tituloDaPilha()).toBe('Editar profissional')
    expect(rotas.getPathname()).toBe('/gestor/profissionais/prof-1')
    expect(buscarMock).toHaveBeenCalledWith('est-1', 'prof-1')
    expect(testRouter.canGoBack()).toBe(true)
  })

  it('descarta as alterações ao voltar, sem salvar nem pedir confirmação', async () => {
    const rotas = await abrirEdicao()
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Carolina')

    await act(async () => testRouter.back())

    expect(rotas.getPathname()).toBe('/gestor/profissionais')
    expect(await screen.findByText('Carla Mendes')).toBeOnTheScreen()
    expect(screen.queryByLabelText('Nome')).not.toBeOnTheScreen()
    expect(atualizarMock).not.toHaveBeenCalled()
  })

  it('mostra só o indicador enquanto o profissional carrega', async () => {
    buscarMock.mockReturnValue(new Promise(() => {}))
    await abrirLista()

    await tocarEditar()

    expect(await screen.findByLabelText('Carregando profissional')).toBeOnTheScreen()
    expect(screen.queryByLabelText('Nome')).not.toBeOnTheScreen()
  })

  it.each([
    ['Profissional não encontrado.'],
    ['Você não tem permissão para acessar este profissional.'],
    ['Não foi possível carregar o profissional. Verifique sua conexão e tente novamente.'],
  ])('mostra só "%s" quando a carga falha', async (mensagem) => {
    buscarMock.mockRejectedValue(new ProfissionalError(mensagem))
    await abrirLista()

    await tocarEditar()

    expect(await screen.findByRole('alert')).toHaveTextContent(mensagem)
    expect(screen.queryByLabelText('Nome')).not.toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Salvar alterações' })).not.toBeOnTheScreen()
  })

  it('mostra a mensagem genérica para uma falha inesperada na carga', async () => {
    buscarMock.mockRejectedValue(new Error('falhou'))
    await abrirLista()

    await tocarEditar()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar o profissional. Tente novamente mais tarde.',
    )
  })

  it('preenche o formulário com os dados, os serviços e a foto do profissional', async () => {
    await abrirEdicao()

    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Carla')
    expect(screen.getByLabelText('E-mail')).toHaveDisplayValue('carla.mendes@email.com')
    expect(screen.getByLabelText('CPF')).toHaveDisplayValue('529.982.247-25')
    expect(screen.getByLabelText('CPF')).toBeDisabled()
    expect(screen.getByLabelText('Telefone')).toHaveDisplayValue('(31) 98888-1001')
    expect(screen.queryByLabelText('Senha de acesso')).not.toBeOnTheScreen()
    expect(screen.getByRole('checkbox', { name: /Escova/ })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: /Corte feminino/ })).not.toBeChecked()
    expect(screen.getByRole('image', { name: 'Foto atual' })).toBeOnTheScreen()
  })

  it('salva sem foto nova e volta à lista atualizada com a mensagem de sucesso', async () => {
    const rotas = await abrirEdicao()
    listarProfissionaisMock.mockResolvedValue([{ ...NA_LISTA, email: 'carla.nova@email.com' }])
    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'carla.nova@email.com')

    await salvar()

    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
    expect(await screen.findByText('carla.nova@email.com')).toBeOnTheScreen()
    expect(atualizarMock).toHaveBeenCalledWith(
      'est-1',
      'prof-1',
      expect.objectContaining({ email: 'carla.nova@email.com', servicoIds: ['srv-2'] }),
    )
    expect(enviarFotoMock).not.toHaveBeenCalled()
    expect(rotas.getPathname()).toBe('/gestor/profissionais')
    expect(testRouter.canGoBack()).toBe(false)
  })

  it('envia a foto nova depois de salvar os dados', async () => {
    await abrirEdicao()
    await escolherDaGaleria()

    await salvar()

    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
    expect(enviarFotoMock).toHaveBeenCalledWith('est-1', 'prof-1', { uri: 'file:///nova.jpg' })
  })

  it('mantém os dados salvos e avisa quando só a foto não é salva', async () => {
    enviarFotoMock.mockRejectedValue(new ProfissionalError('falhou'))
    await abrirEdicao()
    await escolherDaGaleria()

    await salvar()

    expect(await screen.findByText(SUCESSO_SEM_FOTO)).toBeOnTheScreen()
  })

  it('desabilita o botão e mostra "Salvando…" durante o envio', async () => {
    atualizarMock.mockReturnValue(new Promise(() => {}))
    await abrirEdicao()

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))
    })

    const botao = screen.getByRole('button', { name: 'Salvando…' })
    expect(botao).toBeDisabled()
    expect(botao).toBeBusy()
  })

  it('mostra o e-mail repetido embaixo do campo e fica na edição, sem perder o que foi digitado', async () => {
    atualizarMock.mockRejectedValue(new ProfissionalError('Este e-mail já está cadastrado.', 'email'))
    const rotas = await abrirEdicao()
    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'rafael.souza@email.com')

    await salvar()

    expect(await screen.findByText('Este e-mail já está cadastrado.')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    expect(screen.getByLabelText('E-mail')).toHaveDisplayValue('rafael.souza@email.com')
    expect(rotas.getPathname()).toBe('/gestor/profissionais/prof-1')
    expect(enviarFotoMock).not.toHaveBeenCalled()
  })

  it('mostra os demais erros ao salvar no alerta do topo, sem perder o que foi digitado', async () => {
    atualizarMock.mockRejectedValue(new ProfissionalError('Profissional não encontrado.'))
    await abrirEdicao()
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Carolina')

    await salvar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Profissional não encontrado.')
    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Carolina')
  })
})
