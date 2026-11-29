import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library'
import { Text } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import {
  EstabelecimentoError,
  atualizarEstabelecimento,
  buscarDadosDoEstabelecimento,
  cadastrarEstabelecimento,
  enviarFotoEstabelecimento,
  type DadosDoEstabelecimento,
} from '@/services/estabelecimentoService'
import { escolherFoto } from '@/services/fotoAparelho'
import { DadosEstabelecimento } from './DadosEstabelecimento'

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default)
jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/components/CampoHora/CampoHora', () => jest.requireActual('@/testes/CampoHoraFalso'))
jest.mock('@/services/fotoAparelho', () => ({ escolherFoto: jest.fn() }))

jest.mock('@/services/estabelecimentoService', () => {
  const real = jest.requireActual('@/services/estabelecimentoService')
  return {
    ...real,
    buscarDadosDoEstabelecimento: jest.fn(),
    atualizarEstabelecimento: jest.fn(),
    cadastrarEstabelecimento: jest.fn(),
    enviarFotoEstabelecimento: jest.fn(),
  }
})

const buscarMock = jest.mocked(buscarDadosDoEstabelecimento)
const atualizarMock = jest.mocked(atualizarEstabelecimento)
const cadastrarMock = jest.mocked(cadastrarEstabelecimento)
const enviarFotoMock = jest.mocked(enviarFotoEstabelecimento)
const escolherFotoMock = jest.mocked(escolherFoto)

const ERRO_CARGA = 'Não foi possível carregar os dados do estabelecimento. Tente novamente em instantes.'
const SEM_ESTABELECIMENTO = 'Você ainda não possui um estabelecimento cadastrado.'
const SUCESSO = 'Dados do estabelecimento atualizados com sucesso.'
const SUCESSO_SEM_FOTO = 'Dados do estabelecimento atualizados com sucesso, mas a foto não foi salva.'
const SUCESSO_CADASTRO = 'Estabelecimento cadastrado com sucesso.'

const DADOS: DadosDoEstabelecimento = {
  id: 'est-1',
  nome: 'Barbearia Silva',
  razaoSocial: 'Barbearia Silva LTDA',
  cnpj: '11222333000181',
  email: 'contato@barbearia.com',
  endereco: 'Rua das Flores, 10',
  latitude: -19.920382,
  longitude: -43.938004,
  telefone: '31999990000',
  descricao: 'Corte e barba',
  fidelidade: true,
  redeSocial: null,
  horarioAbertura: '09:00:00',
  horarioFechamento: '18:00:00',
  diasFuncionamento: ['segunda', 'terca'],
  fotoAtualizadaEm: null,
  gestorId: 'ges-1',
}

function Painel() {
  const { aviso } = useLocalSearchParams<{ aviso?: string }>()
  return <Text>{aviso ?? 'Painel do gestor'}</Text>
}

async function abrir(initialUrl = '/gestor/dados') {
  return renderRouter(
    {
      'gestor/_layout': LayoutStacks,
      'gestor/(tabs)/_layout': () => <Text>Abas</Text>,
      'gestor/painel': Painel,
      'gestor/dados': DadosEstabelecimento,
    },
    { initialUrl },
  )
}

async function abrirCadastro() {
  const rotas = await abrir('/gestor/dados?modo=cadastro')
  await act(async () => {})
  return rotas
}

async function abrirCom(dados: DadosDoEstabelecimento | null = DADOS) {
  buscarMock.mockResolvedValue(dados)
  const rotas = await abrir()
  await act(async () => {})
  return rotas
}

function valorDoCampo(rotulo: string) {
  return screen.getByLabelText(rotulo).props.value
}

async function salvar() {
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('DadosEstabelecimento', () => {
  it('mostra o indicador enquanto carrega', async () => {
    buscarMock.mockReturnValue(new Promise(() => {}))

    await abrir()

    expect(await screen.findByLabelText('Carregando dados do estabelecimento')).toBeOnTheScreen()
  })

  it('mostra a mensagem quando o gestor não tem estabelecimento', async () => {
    await abrirCom(null)

    expect(await screen.findByText(SEM_ESTABELECIMENTO)).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Salvar alterações' })).toBeNull()
  })

  it('mostra o erro da carga e tenta de novo pelo botão', async () => {
    buscarMock.mockRejectedValueOnce(new Error('falhou'))
    await abrir()
    await act(async () => {})

    expect(await screen.findByText(ERRO_CARGA)).toBeOnTheScreen()

    buscarMock.mockResolvedValue(DADOS)
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByLabelText('Nome fantasia')).toBeOnTheScreen()
    expect(screen.queryByText(ERRO_CARGA)).toBeNull()
  })

  it('preenche o formulário com os dados do estabelecimento', async () => {
    await abrirCom()

    expect(valorDoCampo('Nome fantasia')).toBe('Barbearia Silva')
    expect(valorDoCampo('Razão social')).toBe('Barbearia Silva LTDA')
    expect(valorDoCampo('CNPJ')).toBe('11.222.333/0001-81')
    expect(valorDoCampo('E-mail')).toBe('contato@barbearia.com')
    expect(valorDoCampo('Endereço')).toBe('Rua das Flores, 10')
    expect(valorDoCampo('Latitude')).toBe('-19.920382')
    expect(valorDoCampo('Longitude')).toBe('-43.938004')
    expect(valorDoCampo('Telefone')).toBe('(31) 99999-0000')
    expect(valorDoCampo('Descrição (opcional)')).toBe('Corte e barba')
    expect(screen.getByRole('switch', { name: 'Programa de fidelidade' }).props.accessibilityState.checked).toBe(true)
    expect(screen.getByRole('checkbox', { name: /Segunda/ }).props.accessibilityState.checked).toBe(true)
    expect(screen.getByRole('checkbox', { name: /Terça/ }).props.accessibilityState.checked).toBe(true)
    expect(screen.getByRole('checkbox', { name: /Quarta/ }).props.accessibilityState.checked).toBe(false)
  })

  it('aplica a máscara de CNPJ e de telefone enquanto digita', async () => {
    await abrirCom()

    await fireEvent.changeText(screen.getByLabelText('CNPJ'), '11222333000181')
    await fireEvent.changeText(screen.getByLabelText('Telefone'), '31988881001')

    expect(valorDoCampo('CNPJ')).toBe('11.222.333/0001-81')
    expect(valorDoCampo('Telefone')).toBe('(31) 98888-1001')
  })

  it('aceita a vírgula e o sinal negativo nas coordenadas e envia como número', async () => {
    atualizarMock.mockResolvedValue(undefined)

    await abrirCom()
    await act(async () => {})

    await fireEvent.changeText(screen.getByLabelText('Latitude'), '-19,920382')
    await fireEvent.changeText(screen.getByLabelText('Longitude'), '-43,938004')

    expect(valorDoCampo('Latitude')).toBe('-19.920382')
    expect(valorDoCampo('Longitude')).toBe('-43.938004')

    await salvar()

    expect(atualizarMock).toHaveBeenCalledWith(
      'est-1',
      expect.objectContaining({ latitude: -19.920382, longitude: -43.938004 }),
    )
    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
  })

  it('não envia quando os campos obrigatórios estão vazios', async () => {
    await abrirCom({ ...DADOS, nome: '', razaoSocial: '', cnpj: '', email: '', endereco: '', telefone: '' })
    await salvar()

    expect(atualizarMock).not.toHaveBeenCalled()
    expect(await screen.findAllByText('Campo obrigatório.')).not.toHaveLength(0)
  })

  it('mostra o erro do CNPJ inválido sem enviar', async () => {
    await abrirCom()

    await fireEvent.changeText(screen.getByLabelText('CNPJ'), '123')
    await salvar()

    expect(atualizarMock).not.toHaveBeenCalled()
    expect(await screen.findByText('Informe um CNPJ válido.')).toBeOnTheScreen()
  })

  it('mostra o erro quando o fechamento é anterior à abertura', async () => {
    await abrirCom({ ...DADOS, horarioFechamento: '08:00:00' })

    await salvar()

    expect(atualizarMock).not.toHaveBeenCalled()
    expect(await screen.findByText('O fechamento deve ser depois da abertura.')).toBeOnTheScreen()
  })

  it('envia os dados convertidos e volta para o painel com o aviso', async () => {
    atualizarMock.mockResolvedValue(undefined)
    const rotas = await abrirCom()
    await act(async () => {})

    await salvar()

    expect(atualizarMock).toHaveBeenCalledWith('est-1', {
      nome: 'Barbearia Silva',
      razaoSocial: 'Barbearia Silva LTDA',
      cnpj: '11222333000181',
      email: 'contato@barbearia.com',
      endereco: 'Rua das Flores, 10',
      latitude: -19.920382,
      longitude: -43.938004,
      telefone: '31999990000',
      horarioAbertura: '09:00',
      horarioFechamento: '18:00',
      diasFuncionamento: ['segunda', 'terca'],
      fidelidade: true,
      descricao: 'Corte e barba',
    })
    expect(await screen.findByText(SUCESSO)).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/gestor/painel')
  })

  it('marca o CNPJ como campo quando a API recusa', async () => {
    atualizarMock.mockRejectedValue(new EstabelecimentoError('CNPJ já cadastrado.', 'cnpj'))
    await abrirCom()
    await act(async () => {})

    await salvar()

    expect(await screen.findByText('CNPJ já cadastrado.')).toBeOnTheScreen()
    expect(screen.queryByText(SUCESSO)).toBeNull()
  })

  it('mostra o alerta do servidor nos outros erros da API', async () => {
    atualizarMock.mockRejectedValue(new EstabelecimentoError('Não foi possível salvar o estabelecimento agora. Tente novamente em instantes.'))
    await abrirCom()
    await act(async () => {})

    await salvar()

    expect(
      await screen.findByText('Não foi possível salvar o estabelecimento agora. Tente novamente em instantes.'),
    ).toBeOnTheScreen()
  })

  it('envia a foto escolhida e avisa quando ela não é salva', async () => {
    atualizarMock.mockResolvedValue(undefined)
    enviarFotoMock.mockRejectedValue(new Error('falhou'))
    escolherFotoMock.mockResolvedValue({ tipo: 'foto', foto: { uri: 'file:///nova.jpg' } })

    await abrirCom()
    await act(async () => {})

    await fireEvent.press(screen.getByTestId('campo-foto-circulo'))
    await fireEvent.press(await screen.findByText('Escolher da galeria'))
    await salvar()

    expect(enviarFotoMock).toHaveBeenCalledWith('est-1', { uri: 'file:///nova.jpg' })
    expect(await screen.findByText(SUCESSO_SEM_FOTO)).toBeOnTheScreen()
  })

  describe('modo cadastro', () => {
    const NOVOS_CAMPOS: Record<string, string> = {
      'Nome fantasia': 'Barbearia Nova',
      'Razão social': 'Barbearia Nova LTDA',
      CNPJ: '11222333000181',
      'E-mail': 'nova@barbearia.com',
      Endereço: 'Rua B, 20',
      Latitude: '-19.9',
      Longitude: '-43.9',
      Telefone: '31988880000',
      'Horário de abertura': '09:00',
      'Horário de fechamento': '18:00',
    }

    async function preencherTudo() {
      for (const [rotulo, valor] of Object.entries(NOVOS_CAMPOS)) {
        await fireEvent.changeText(screen.getByLabelText(rotulo), valor)
      }
    }

    it('abre o formulário vazio sem buscar o estabelecimento', async () => {
      await abrirCadastro()

      expect(buscarMock).not.toHaveBeenCalled()
      expect(valorDoCampo('Nome fantasia')).toBe('')
      expect(valorDoCampo('Razão social')).toBe('')
      expect(screen.getByRole('button', { name: 'Cadastrar estabelecimento' })).toBeOnTheScreen()
      expect(screen.queryByText(SEM_ESTABELECIMENTO)).toBeNull()
    })

    it('não envia com o formulário vazio', async () => {
      await abrirCadastro()

      await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar estabelecimento' }))

      expect(cadastrarMock).not.toHaveBeenCalled()
      expect(await screen.findAllByText('Campo obrigatório.')).not.toHaveLength(0)
    })

    it('envia os dados convertidos e volta para o painel com o aviso de cadastro', async () => {
      cadastrarMock.mockResolvedValue({ id: 'est-9' })

      const rotas = await abrirCadastro()
      await preencherTudo()
      await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar estabelecimento' }))

      expect(cadastrarMock).toHaveBeenCalledWith({
        nome: 'Barbearia Nova',
        razaoSocial: 'Barbearia Nova LTDA',
        cnpj: '11222333000181',
        email: 'nova@barbearia.com',
        endereco: 'Rua B, 20',
        latitude: -19.9,
        longitude: -43.9,
        telefone: '31988880000',
        horarioAbertura: '09:00',
        horarioFechamento: '18:00',
        diasFuncionamento: [],
        fidelidade: false,
        descricao: '',
      })
      expect(await screen.findByText(SUCESSO_CADASTRO)).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/painel')
    })

    it('marca o CNPJ como campo quando a API recusa', async () => {
      cadastrarMock.mockRejectedValue(new EstabelecimentoError('CNPJ já cadastrado.', 'cnpj'))

      await abrirCadastro()
      await preencherTudo()
      await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar estabelecimento' }))

      expect(await screen.findByText('CNPJ já cadastrado.')).toBeOnTheScreen()
      expect(screen.queryByText(SUCESSO_CADASTRO)).toBeNull()
    })
  })
})
