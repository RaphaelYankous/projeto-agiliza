import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library'
import { useLocalSearchParams } from 'expo-router'
import { Text } from 'react-native'
import LayoutAbasGestor from '@/app/(logado)/gestor/(tabs)/_layout'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { buscarResumoMensal, type ResumoMensal } from '@/services/agendamentosService'
import { buscarMeuEstabelecimento, listarServicos, type MeuEstabelecimento } from '@/services/estabelecimentoService'
import { listarProfissionais, type ProfissionalDaLista } from '@/services/profissionaisService'
import { PainelGestor } from './PainelGestor'

jest.mock('@/services/estabelecimentoService', () => ({
  buscarMeuEstabelecimento: jest.fn(),
  listarServicos: jest.fn(),
}))

jest.mock('@/services/profissionaisService', () => ({
  listarProfissionais: jest.fn(),
}))

jest.mock('@/services/agendamentosService', () => ({
  buscarResumoMensal: jest.fn(),
}))

const buscarEstabelecimentoMock = jest.mocked(buscarMeuEstabelecimento)
const listarServicosMock = jest.mocked(listarServicos)
const listarProfissionaisMock = jest.mocked(listarProfissionais)
const buscarResumoMock = jest.mocked(buscarResumoMensal)

const ESTABELECIMENTO: MeuEstabelecimento = {
  id: 'est-1',
  fidelidade: true,
  nome: 'Barbearia Silva',
  endereco: 'Rua das Flores, 100 - Centro',
  telefone: '31999990000',
  horarioAbertura: '09:00:00',
  horarioFechamento: '18:00:00',
}

const RESUMO: ResumoMensal = {
  servicosRealizados: 14,
  agendamentos: 30,
  faturamentoEstimado: 62000,
  agendamentosHoje: 4,
}

const SERVICOS = [
  { id: 'srv-1', nome: 'Corte', preco: 5000 },
  { id: 'srv-2', nome: 'Barba', preco: 3000 },
  { id: 'srv-3', nome: 'Combo', preco: 7000 },
]

function profissionais(quantidade: number) {
  return Array.from({ length: quantidade }, (_, i) => ({ id: `prof-${i}` }) as ProfissionalDaLista)
}

function responder({
  estabelecimento = ESTABELECIMENTO as MeuEstabelecimento | null,
  quantidadeProfissionais = 2,
} = {}) {
  buscarEstabelecimentoMock.mockResolvedValue(estabelecimento)
  listarServicosMock.mockResolvedValue(SERVICOS)
  listarProfissionaisMock.mockResolvedValue(profissionais(quantidadeProfissionais))
  buscarResumoMock.mockResolvedValue(RESUMO)
}

function Aba() {
  return <Text>Outra aba</Text>
}

function TelaDados() {
  const { modo } = useLocalSearchParams<{ modo?: string }>()
  return <Text>Dados: {modo ?? 'edicao'}</Text>
}

async function abrir() {
  const rotas = await renderRouter(
    {
      'gestor/_layout': LayoutStacks,
      'gestor/(tabs)/_layout': LayoutAbasGestor,
      'gestor/(tabs)/painel': PainelGestor,
      'gestor/(tabs)/agenda': Aba,
      'gestor/(tabs)/servicos': Aba,
      'gestor/(tabs)/fidelidade': Aba,
      'gestor/(tabs)/perfil': Aba,
      'gestor/fotos': () => <Text>Galeria do estabelecimento</Text>,
      'gestor/dados': TelaDados,
      'gestor/profissionais/index': () => <Text>Lista de profissionais</Text>,
    },
    { initialUrl: '/gestor/painel' },
  )
  await act(async () => {})
  return rotas
}

function botaoGestao(nome: RegExp) {
  return screen.getByRole('button', { name: nome })
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 10, 24, 10, 0), doNotFake: ['nextTick', 'setImmediate'] })
  jest.clearAllMocks()
  responder()
})

afterEach(() => {
  jest.useRealTimers()
})

describe('PainelGestor', () => {
  describe('dados do estabelecimento', () => {
    it('mostra o nome do estabelecimento no título', async () => {
      await abrir()

      expect(await screen.findByRole('heading', { name: 'Painel · Barbearia Silva' })).toBeOnTheScreen()
    })

    it('mostra o nome, o endereço, o telefone formatado e o horário', async () => {
      await abrir()

      expect(await screen.findByText('Barbearia Silva')).toBeOnTheScreen()
      expect(screen.getByLabelText('Endereço: Rua das Flores, 100 - Centro')).toBeOnTheScreen()
      expect(screen.getByLabelText('Telefone: (31) 99999-0000')).toBeOnTheScreen()
      expect(screen.getByLabelText('Horário: 09:00 às 18:00')).toBeOnTheScreen()
    })

    it.each([
      [10, '09:00:00', '18:00:00', 'Aberto agora'],
      [20, '09:00:00', '18:00:00', 'Fechado agora'],
      [10, null, null, 'Horário não informado'],
    ])('às %ih com funcionamento %s–%s mostra "%s"', async (hora, abertura, fechamento, selo) => {
      jest.setSystemTime(new Date(2026, 10, 24, hora, 0))
      responder({ estabelecimento: { ...ESTABELECIMENTO, horarioAbertura: abertura, horarioFechamento: fechamento } })

      await abrir()

      expect(await screen.findByText(selo)).toBeOnTheScreen()
    })

    it('mostra as contagens de serviços e de profissionais', async () => {
      await abrir()

      expect(await screen.findByLabelText('Serviços cadastrados: 3')).toBeOnTheScreen()
      expect(screen.getByLabelText('Profissionais na equipe: 2')).toBeOnTheScreen()
    })

    it('mostra "—" na contagem que não carregou e mantém o resto do painel', async () => {
      listarProfissionaisMock.mockRejectedValue(new Error('falhou'))

      await abrir()

      expect(await screen.findByLabelText('Profissionais na equipe: —')).toBeOnTheScreen()
      expect(screen.getByLabelText('Serviços cadastrados: 3')).toBeOnTheScreen()
      expect(screen.getByText('Barbearia Silva')).toBeOnTheScreen()
    })
  })

  describe('resumo do mês', () => {
    it('mostra os quatro indicadores do mês', async () => {
      await abrir()

      expect(await screen.findByRole('header', { name: 'Resumo do mês' })).toBeOnTheScreen()
      expect(screen.getByLabelText('Serviços realizados no mês: 14')).toBeOnTheScreen()
      expect(screen.getByLabelText('Agendamentos do mês: 30')).toBeOnTheScreen()
      expect(screen.getByLabelText(/^Faturamento estimado no mês: /)).toBeOnTheScreen()
      expect(screen.getByLabelText('Agendamentos hoje: 4')).toBeOnTheScreen()
      expect(buscarResumoMock).toHaveBeenCalledWith('est-1')
    })

    it('mostra o faturamento estimado em reais', async () => {
      await abrir()

      const faturamento = await screen.findByLabelText(/^Faturamento estimado no mês: /)
      expect(faturamento).toHaveTextContent(/R\$\s620,00/)
    })

    it('avisa que o resumo está indisponível e mantém o resto do painel', async () => {
      buscarResumoMock.mockRejectedValue(new Error('falhou'))

      await abrir()

      expect(await screen.findByText('Resumo indisponível no momento.')).toBeOnTheScreen()
      expect(screen.getByText('Barbearia Silva')).toBeOnTheScreen()
      expect(screen.getByRole('header', { name: 'Gestão' })).toBeOnTheScreen()
    })
  })

  describe('seção Gestão', () => {
    it('mostra os atalhos na ordem esperada', async () => {
      await abrir()

      await screen.findByRole('header', { name: 'Gestão' })
      const atalhos = screen
        .getAllByRole('button', { name: /^(Dados do estabelecimento|Fotos do estabelecimento|Profissionais)/ })
        .map((botao) => botao.props.accessibilityLabel)
      expect(atalhos).toEqual(['Dados do estabelecimento', 'Fotos do estabelecimento', 'Profissionais'])
    })

    it('abre as fotos do estabelecimento pelo atalho', async () => {
      const rotas = await abrir()

      await fireEvent.press(await screen.findByRole('button', { name: 'Fotos do estabelecimento' }))

      expect(await screen.findByText('Galeria do estabelecimento')).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/fotos')
    })

    it('abre a lista de profissionais pelo atalho', async () => {
      const rotas = await abrir()

      await fireEvent.press(await screen.findByRole('button', { name: 'Profissionais' }))

      expect(await screen.findByText('Lista de profissionais')).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/profissionais')
    })

    it('abre os dados do estabelecimento pelo atalho', async () => {
      const rotas = await abrir()
      await screen.findByRole('header', { name: 'Gestão' })

      await fireEvent.press(botaoGestao(/^Dados do estabelecimento/))

      expect(await screen.findByText('Dados: edicao')).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/dados')
    })

    it('anuncia os atalhos conforme a disponibilidade', async () => {
      await abrir()
      await screen.findByRole('header', { name: 'Gestão' })

      expect(botaoGestao(/^Dados do estabelecimento/)).toBeEnabled()
      expect(screen.getByRole('button', { name: 'Fotos do estabelecimento' })).toBeEnabled()
      expect(screen.getByRole('button', { name: 'Profissionais' })).toBeEnabled()
    })
  })

  describe('estados da tela', () => {
    it('mostra o indicador enquanto carrega', async () => {
      buscarEstabelecimentoMock.mockReturnValue(new Promise(() => {}))

      await abrir()

      expect(screen.getByLabelText('Carregando painel')).toBeOnTheScreen()
    })

    it('mostra o erro com a opção de tentar novamente', async () => {
      buscarEstabelecimentoMock.mockRejectedValue(new Error('falhou'))

      await abrir()

      expect(await screen.findByText('Não foi possível carregar o painel.')).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeOnTheScreen()
      expect(screen.queryByRole('header', { name: 'Gestão' })).not.toBeOnTheScreen()
    })

    it('carrega o painel ao tentar novamente', async () => {
      buscarEstabelecimentoMock.mockRejectedValueOnce(new Error('falhou'))

      await abrir()
      await fireEvent.press(await screen.findByRole('button', { name: 'Tentar novamente' }))

      expect(await screen.findByText('Barbearia Silva')).toBeOnTheScreen()
      expect(screen.queryByText('Não foi possível carregar o painel.')).not.toBeOnTheScreen()
    })

    it('avisa o gestor sem estabelecimento e orienta o cadastro', async () => {
      responder({ estabelecimento: null })

      await abrir()

      expect(await screen.findByText('Nenhum estabelecimento vinculado')).toBeOnTheScreen()
      expect(screen.getByText(/Cadastre o seu para começar a receber agendamentos/)).toBeOnTheScreen()
      expect(screen.getByRole('heading', { name: 'Painel' })).toBeOnTheScreen()
    })

    it('abre o cadastro pelo botão do estado vazio, no modo cadastro', async () => {
      responder({ estabelecimento: null })

      const rotas = await abrir()

      const botao = await screen.findByRole('button', { name: 'Cadastrar estabelecimento' })
      expect(botao).toBeEnabled()

      await fireEvent.press(botao)

      expect(await screen.findByText('Dados: cadastro')).toBeOnTheScreen()
      expect(rotas.getPathname()).toBe('/gestor/dados')
    })

    it('esconde a seção Gestão do gestor sem estabelecimento', async () => {
      responder({ estabelecimento: null })

      await abrir()

      await screen.findByText('Nenhum estabelecimento vinculado')
      expect(screen.queryByRole('header', { name: 'Gestão' })).not.toBeOnTheScreen()
      expect(screen.queryByRole('button', { name: 'Profissionais' })).not.toBeOnTheScreen()
    })
  })

  describe('atualização dos dados', () => {
    it('recarrega ao puxar a tela para baixo', async () => {
      await abrir()
      await screen.findByLabelText('Profissionais na equipe: 2')
      listarProfissionaisMock.mockResolvedValue(profissionais(3))

      const { refreshControl } = screen.getByTestId('painel-gestor').props
      await act(async () => refreshControl.props.onRefresh())

      expect(await screen.findByLabelText('Profissionais na equipe: 3')).toBeOnTheScreen()
    })

    it('recarrega ao voltar para a aba', async () => {
      await abrir()
      await fireEvent.press(await screen.findByRole('button', { name: 'Profissionais' }))
      await screen.findByText('Lista de profissionais')
      listarProfissionaisMock.mockResolvedValue(profissionais(3))

      await act(async () => testRouter.back())

      expect(await screen.findByLabelText('Profissionais na equipe: 3')).toBeOnTheScreen()
    })
  })
})
