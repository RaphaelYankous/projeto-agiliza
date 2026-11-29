import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library'
import { Text } from 'react-native'
import PerfilRota from '@/app/(logado)/profissional/(tabs)/perfil'
import { AuthContext } from '@/contexts/AuthContext'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { LayoutTabs } from '@/navigation/LayoutTabs'
import { escolherFoto } from '@/services/fotoAparelho'
import {
  atualizarFoto, atualizarNome, consultarAvaliacoes, consultarPerfil, removerFoto,
} from '@/services/perfilProfissionalService'
import { AVALIACOES_PROFISSIONAL, PERFIL_PROFISSIONAL } from '@/testes/perfilProfissional'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/services/fotoAparelho', () => ({ escolherFoto: jest.fn() }))
jest.mock('@/services/perfilProfissionalService', () => ({
  ...jest.requireActual('@/services/perfilProfissionalService'),
  consultarPerfil: jest.fn(),
  consultarAvaliacoes: jest.fn(),
  atualizarNome: jest.fn(),
  atualizarFoto: jest.fn(),
  removerFoto: jest.fn(),
}))

const sair = jest.fn()
const perfilMock = jest.mocked(consultarPerfil)
const avaliacoesMock = jest.mocked(consultarAvaliacoes)
const nomeMock = jest.mocked(atualizarNome)
const fotoMock = jest.mocked(atualizarFoto)
const removerMock = jest.mocked(removerFoto)
const FOTO = 'data:image/jpeg;base64,foto'

async function abrir() {
  await renderRouter({
    _layout: () => {
      const { Slot } = jest.requireActual('expo-router')
      return (
        <AuthContext.Provider value={{ usuario: { email: 'carla@exemplo.com', perfil: 'profissional' }, carregando: false, sessaoExpirada: false, entrar: jest.fn(), sair }}>
          <Slot />
        </AuthContext.Provider>
      )
    },
    perfil: PerfilRota,
  }, { initialUrl: '/perfil' })
}

async function abrirCarregado() {
  await abrir()
  await screen.findByText('Carla Mendes')
}

// Com a pilha e as abas do profissional, para conferir telas abertas a partir do perfil.
async function abrirComPilha() {
  const rotas = await renderRouter({
    _layout: () => {
      const { Slot } = jest.requireActual('expo-router')
      return (
        <AuthContext.Provider value={{ usuario: { email: 'carla@exemplo.com', perfil: 'profissional' }, carregando: false, sessaoExpirada: false, entrar: jest.fn(), sair }}>
          <Slot />
        </AuthContext.Provider>
      )
    },
    'profissional/_layout': LayoutStacks,
    'profissional/(tabs)/_layout': () => <LayoutTabs abas={[{ rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa', habilitada: true }]} />,
    'profissional/(tabs)/perfil': PerfilRota,
    'profissional/fale-conosco': () => <Text>Tela do fale conosco</Text>,
  }, { initialUrl: '/profissional/perfil' })
  await screen.findByText('Carla Mendes')
  return rotas
}

async function puxar() {
  await act(async () => {
    screen.getByTestId('perfil-profissional').props.refreshControl.props.onRefresh()
  })
}

describe('PerfilProfissional', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    perfilMock.mockReset().mockResolvedValue(PERFIL_PROFISSIONAL)
    avaliacoesMock.mockReset().mockResolvedValue(AVALIACOES_PROFISSIONAL)
    nomeMock.mockReset()
    fotoMock.mockReset()
    removerMock.mockReset()
  })

  it('mostra indicador enquanto o perfil carrega, mas permite pedir ajuda e sair', async () => {
    perfilMock.mockReturnValue(new Promise(() => {}))
    await abrir()
    expect(screen.getByLabelText('Carregando perfil')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Ajuda' })).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }))
    expect(sair).toHaveBeenCalledTimes(1)
  })

  it('abre o Fale Conosco em pilha pela opção "Ajuda"', async () => {
    const rotas = await abrirComPilha()

    await fireEvent.press(screen.getByRole('button', { name: 'Ajuda' }))

    expect(await screen.findByText('Tela do fale conosco')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/profissional/fale-conosco')
    expect(testRouter.canGoBack()).toBe(true)
  })

  it('exibe os mesmos dados do web, iniciais, nota e opções da conta', async () => {
    await abrirCarregado()
    expect(screen.getByText('CM')).toBeOnTheScreen()
    expect(screen.getByText('Profissional · Barbearia Silva')).toBeOnTheScreen()
    expect(await screen.findByText('4,5 (2 avaliações)')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Meus serviços' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Avaliações recebidas' })).toBeOnTheScreen()
  })

  it('gera as iniciais sem os espaços nas pontas dos nomes recebidos da API', async () => {
    perfilMock.mockResolvedValue({ ...PERFIL_PROFISSIONAL, nome: '  Carla ', sobrenome: ' Mendes  ' })
    await abrir()
    expect(await screen.findByText('CM')).toBeOnTheScreen()
  })

  it('usa o singular quando há exatamente uma avaliação', async () => {
    avaliacoesMock.mockResolvedValue({
      media: 5,
      quantidade: 1,
      avaliacoes: [AVALIACOES_PROFISSIONAL.avaliacoes[0]],
    })
    await abrirCarregado()
    expect(await screen.findByText('5,0 (1 avaliação)')).toBeOnTheScreen()
    expect(screen.queryByText(/1 avaliações/)).not.toBeOnTheScreen()
  })

  it('abre e recolhe serviços em reais e minutos, sem ações de edição', async () => {
    await abrirCarregado()
    await fireEvent.press(screen.getByRole('button', { name: 'Meus serviços' }))
    expect(screen.getByText('Corte')).toBeOnTheScreen()
    expect(screen.getByText(/R\$\s35,00 · 30 min/)).toBeOnTheScreen()
    expect(screen.getByText('Serviços oferecidos por Barbearia Silva. A edição é feita pelo gestor.')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Meus serviços' })).toHaveProp('accessibilityState', { expanded: true })
    await fireEvent.press(screen.getByRole('button', { name: 'Meus serviços' }))
    expect(screen.queryByText('Corte')).not.toBeOnTheScreen()
  })

  it('mostra avaliações e o comentário ausente, fechando a seção anterior', async () => {
    await abrirCarregado()
    await fireEvent.press(screen.getByRole('button', { name: 'Meus serviços' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Avaliações recebidas' }))
    expect(screen.getByText('Ótimo atendimento!')).toBeOnTheScreen()
    expect(screen.getByText('5/5')).toBeOnTheScreen()
    expect(screen.getByText('Sem comentário')).toBeOnTheScreen()
    expect(screen.queryByText('Corte')).not.toBeOnTheScreen()
  })

  it('trata serviços e avaliações vazios sem inventar uma nota', async () => {
    perfilMock.mockResolvedValue({ ...PERFIL_PROFISSIONAL, servicos: [] })
    avaliacoesMock.mockResolvedValue({ media: null, quantidade: 0, avaliacoes: [] })
    await abrirCarregado()
    expect(await screen.findByText('Sem nota (0 avaliações)')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Meus serviços' }))
    expect(screen.getByText('Nenhum serviço cadastrado neste estabelecimento.')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Avaliações recebidas' }))
    expect(screen.getByText('Nenhuma avaliação recebida ainda.')).toBeOnTheScreen()
  })

  it('não bloqueia o perfil quando as avaliações demoram', async () => {
    avaliacoesMock.mockReturnValue(new Promise(() => {}))
    await abrirCarregado()
    expect(screen.getByText('Carregando avaliações…')).toBeOnTheScreen()
  })

  it('mantém o perfil se as avaliações falham e recupera ao atualizar', async () => {
    avaliacoesMock.mockRejectedValue(new Error())
    await abrirCarregado()
    expect(await screen.findByText('Avaliações indisponíveis no momento')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Avaliações recebidas' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar as avaliações.')
    avaliacoesMock.mockResolvedValue(AVALIACOES_PROFISSIONAL)
    await puxar()
    expect(await screen.findByText('Ótimo atendimento!')).toBeOnTheScreen()
  })

  it('recupera de falha na primeira carga pelo botão de tentar novamente', async () => {
    perfilMock.mockRejectedValue(new Error())
    await abrir()
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar seu perfil profissional. Tente novamente em instantes.')
    perfilMock.mockResolvedValue(PERFIL_PROFISSIONAL)
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByText('Carla Mendes')).toBeOnTheScreen()
  })

  it('mantém os dados anteriores se uma recarga falha', async () => {
    await abrirCarregado()
    perfilMock.mockRejectedValue(new Error())
    await puxar()
    expect(screen.getByText('Carla Mendes')).toBeOnTheScreen()
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar seu perfil profissional. Tente novamente em instantes.')
  })

  it('edita o nome e atualiza o resumo e as iniciais depois de salvar', async () => {
    nomeMock.mockResolvedValue({ nome: 'Ana', sobrenome: 'Souza' })
    await abrirCarregado()
    await fireEvent.press(screen.getByRole('button', { name: 'Editar nome' }))
    await fireEvent.changeText(screen.getByLabelText('Nome'), ' Ana ')
    await fireEvent.changeText(screen.getByLabelText('Sobrenome'), ' Souza ')
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar' }))
    expect(nomeMock).toHaveBeenCalledWith('Ana', 'Souza')
    expect(await screen.findByText('Ana Souza')).toBeOnTheScreen()
    expect(screen.getByText('AS')).toBeOnTheScreen()
    expect(screen.queryByLabelText('Sobrenome')).not.toBeOnTheScreen()
  })

  it('envia foto da galeria e só troca a imagem depois da resposta', async () => {
    jest.mocked(escolherFoto).mockResolvedValue({ tipo: 'foto', foto: { uri: 'file:///foto.jpg' } })
    fotoMock.mockResolvedValue({ foto: FOTO })
    await abrirCarregado()
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))
    expect(fotoMock).toHaveBeenCalledWith({ uri: 'file:///foto.jpg' })
    expect(await screen.findByRole('image', { name: 'Foto atual' })).toHaveProp('source', [{ uri: FOTO }])
    expect(screen.getByRole('button', { name: 'Alterar foto' })).toBeOnTheScreen()
  })

  it('uma recarga atrasada não substitui o nome salvo nem impede a carga das avaliações', async () => {
    await abrirCarregado()
    let concluirPerfil!: (perfil: typeof PERFIL_PROFISSIONAL) => void
    let concluirAvaliacoes!: (dados: typeof AVALIACOES_PROFISSIONAL) => void
    perfilMock.mockReturnValueOnce(new Promise((resolve) => { concluirPerfil = resolve }))
    avaliacoesMock.mockReturnValueOnce(new Promise((resolve) => { concluirAvaliacoes = resolve }))
    await puxar()
    nomeMock.mockResolvedValue({ nome: 'Ana', sobrenome: 'Souza' })
    await fireEvent.press(screen.getByRole('button', { name: 'Editar nome' }))
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Ana')
    await fireEvent.changeText(screen.getByLabelText('Sobrenome'), 'Souza')
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar' }))
    await act(async () => {
      concluirPerfil(PERFIL_PROFISSIONAL)
      concluirAvaliacoes({ media: null, quantidade: 0, avaliacoes: [] })
    })
    expect(screen.getByText('Ana Souza')).toBeOnTheScreen()
    expect(screen.getByText('Sem nota (0 avaliações)')).toBeOnTheScreen()
    expect(screen.getByTestId('perfil-profissional').props.refreshControl.props.refreshing).toBe(false)
  })

  it('preserva a foto anterior quando o envio falha', async () => {
    perfilMock.mockResolvedValue({ ...PERFIL_PROFISSIONAL, foto: FOTO })
    jest.mocked(escolherFoto).mockResolvedValue({ tipo: 'foto', foto: { uri: 'file:///nova.jpg' } })
    fotoMock.mockRejectedValue(new Error())
    await abrirCarregado()
    await fireEvent.press(screen.getByRole('button', { name: 'Alterar foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar a foto. Confira o formato e tente novamente.')
    expect(screen.getByRole('image', { name: 'Foto atual' })).toHaveProp('source', [{ uri: FOTO }])
  })

  it('cancela a remoção sem enviar e remove somente após confirmar', async () => {
    perfilMock.mockResolvedValue({ ...PERFIL_PROFISSIONAL, foto: FOTO })
    removerMock.mockResolvedValue({ foto: null })
    await abrirCarregado()
    await fireEvent.press(screen.getByRole('button', { name: 'Alterar foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Remover foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))
    expect(removerMock).not.toHaveBeenCalled()
    await fireEvent.press(screen.getByRole('button', { name: 'Alterar foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Remover foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Remover foto' }))
    expect(removerMock).toHaveBeenCalledTimes(1)
    expect(await screen.findByText('CM')).toBeOnTheScreen()
    expect(screen.queryByRole('image')).not.toBeOnTheScreen()
  })

  it('mantém a foto e permite tentar novamente se a remoção falha', async () => {
    perfilMock.mockResolvedValue({ ...PERFIL_PROFISSIONAL, foto: FOTO })
    removerMock.mockRejectedValue(new Error())
    await abrirCarregado()
    await fireEvent.press(screen.getByRole('button', { name: 'Alterar foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Remover foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Remover foto' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível remover a foto. Tente novamente.')
    expect(screen.getByRole('image', { name: 'Foto atual' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Remover foto' })).toBeEnabled()
  })
})
