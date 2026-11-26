import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library'
import { router } from 'expo-router'
import { Alert, Linking, Text } from 'react-native'
import Fotos from '@/app/(logado)/gestor/fotos'
import { LayoutStacks } from '@/navigation/LayoutStacks'
import { buscarMeuEstabelecimento, type MeuEstabelecimento } from '@/services/estabelecimentoService'
import { escolherFotosGaleria } from '@/services/fotoAparelho'
import {
  GaleriaError,
  enviarFotosGaleria,
  listarFotosGaleria,
  removerFotoGaleria,
  type FotoGaleria,
} from '@/services/galeriaService'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

jest.mock('@/services/estabelecimentoService', () => ({
  buscarMeuEstabelecimento: jest.fn(),
}))

jest.mock('@/services/fotoAparelho', () => ({
  escolherFotosGaleria: jest.fn(),
}))

jest.mock('@/services/galeriaService', () => {
  const real = jest.requireActual('@/services/galeriaService')
  return {
    ...real,
    listarFotosGaleria: jest.fn(),
    enviarFotosGaleria: jest.fn(),
    removerFotoGaleria: jest.fn(),
  }
})

const buscarEstabelecimentoMock = jest.mocked(buscarMeuEstabelecimento)
const listarFotosMock = jest.mocked(listarFotosGaleria)
const enviarFotosMock = jest.mocked(enviarFotosGaleria)
const removerFotoMock = jest.mocked(removerFotoGaleria)
const escolherFotosMock = jest.mocked(escolherFotosGaleria)

const ESTABELECIMENTO: MeuEstabelecimento = { id: 'est-1', fidelidade: true, nome: 'Barbearia Silva' }

function criarFotos(quantidade: number): FotoGaleria[] {
  return Array.from({ length: quantidade }, (_, indice) => ({
    id: `f${indice + 1}`,
    criadaEm: `2026-11-0${(indice % 9) + 1}T10:00:00.000Z`,
  }))
}

function responder({
  estabelecimento = ESTABELECIMENTO as MeuEstabelecimento | null,
  fotos = criarFotos(2),
} = {}) {
  buscarEstabelecimentoMock.mockResolvedValue(estabelecimento)
  listarFotosMock.mockResolvedValue(fotos)
}

async function abrir() {
  const rotas = await renderRouter(
    {
      'gestor/_layout': LayoutStacks,
      'gestor/(tabs)/_layout': () => <Text>Abas</Text>,
      'gestor/fotos': Fotos,
      'gestor/premios/novo': () => <Text>Outra tela</Text>,
    },
    { initialUrl: '/gestor/fotos' },
  )
  await act(async () => {})
  return rotas
}

beforeEach(() => {
  jest.clearAllMocks()
  responder()
  escolherFotosMock.mockResolvedValue({ tipo: 'cancelado' })
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('FotosEstabelecimento', () => {
  describe('carregamento e estados', () => {
    it('mostra o indicador enquanto carrega', async () => {
      buscarEstabelecimentoMock.mockReturnValue(new Promise(() => {}))

      await abrir()

      expect(screen.getByLabelText('Carregando fotos')).toBeOnTheScreen()
    })

    it('mostra o subtítulo, o contador, a dica e as fotos em ordem sem repetir o título no corpo', async () => {
      await abrir()

      expect(
        await screen.findByText('As fotos da galeria aparecem na página do estabelecimento. Limite de 10 fotos.'),
      ).toBeOnTheScreen()
      expect(screen.queryByRole('header', { name: 'Fotos do estabelecimento' })).not.toBeOnTheScreen()
      expect(screen.getByText('2 de 10 fotos')).toBeOnTheScreen()
      expect(
        screen.getByText(
          'Você pode escolher várias fotos de uma vez. JPG, PNG ou WebP, até 2 MB cada. As fotos são salvas na hora.',
        ),
      ).toBeOnTheScreen()
      expect(screen.getByRole('image', { name: 'Foto 1 de 2' })).toBeOnTheScreen()
      expect(screen.getByRole('image', { name: 'Foto 2 de 2' })).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Adicionar fotos' })).toBeEnabled()
    })

    it('mostra o estado vazio quando não há fotos na galeria', async () => {
      responder({ fotos: [] })

      await abrir()

      expect(await screen.findByText('0 de 10 fotos')).toBeOnTheScreen()
      expect(screen.getByText('Nenhuma foto na galeria')).toBeOnTheScreen()
      expect(screen.getByText('Adicione fotos do espaço para os clientes conhecerem o estabelecimento.')).toBeOnTheScreen()
    })

    it('avisa o gestor sem estabelecimento', async () => {
      responder({ estabelecimento: null })

      await abrir()

      expect(await screen.findByText('Nenhum estabelecimento vinculado')).toBeOnTheScreen()
      expect(screen.getByText('Você ainda não possui um estabelecimento cadastrado.')).toBeOnTheScreen()
      expect(listarFotosMock).not.toHaveBeenCalled()
    })

    it('mostra erro e permite tentar novamente na primeira carga', async () => {
      listarFotosMock.mockRejectedValueOnce(new Error('falhou'))

      await abrir()

      expect(await screen.findByText('Não foi possível carregar as fotos. Tente novamente em instantes.')).toBeOnTheScreen()
      await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))

      expect(await screen.findByText('2 de 10 fotos')).toBeOnTheScreen()
    })

    it('desabilita o botão e avisa quando a galeria chega ao limite de 10 fotos', async () => {
      responder({ fotos: criarFotos(10) })

      await abrir()

      expect(await screen.findByText('10 de 10 fotos')).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Adicionar fotos' })).toBeDisabled()
      expect(screen.getByText('A galeria está completa. Remova uma foto para adicionar outra.')).toBeOnTheScreen()
    })
  })

  describe('envio de fotos', () => {
    it('envia várias fotos escolhidas da galeria e atualiza a lista e o contador', async () => {
      escolherFotosMock.mockResolvedValue({
        tipo: 'fotos',
        fotos: [{ uri: 'file:///1.jpg' }, { uri: 'file:///2.jpg' }],
      })
      enviarFotosMock.mockResolvedValue(criarFotos(4))

      await abrir()
      await screen.findByText('2 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Adicionar fotos' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

      expect(escolherFotosMock).toHaveBeenCalledWith('galeria', 8)
      expect(enviarFotosMock).toHaveBeenCalledWith('est-1', [{ uri: 'file:///1.jpg' }, { uri: 'file:///2.jpg' }])
      expect(await screen.findByText('2 fotos adicionadas à galeria.')).toBeOnTheScreen()
      expect(screen.getByText('4 de 10 fotos')).toBeOnTheScreen()
    })

    it('envia uma foto tirada pela câmera com mensagem no singular', async () => {
      escolherFotosMock.mockResolvedValue({
        tipo: 'fotos',
        fotos: [{ uri: 'file:///camera.jpg' }],
      })
      enviarFotosMock.mockResolvedValue(criarFotos(3))

      await abrir()
      await screen.findByText('2 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Adicionar fotos' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Tirar foto' }))

      expect(escolherFotosMock).toHaveBeenCalledWith('camera', 8)
      expect(await screen.findByText('Foto adicionada à galeria.')).toBeOnTheScreen()
      expect(screen.getByText('3 de 10 fotos')).toBeOnTheScreen()
    })

    it('mostra "Enviando fotos…" enquanto o envio está em andamento', async () => {
      let resolver!: (fotos: FotoGaleria[]) => void
      escolherFotosMock.mockResolvedValue({ tipo: 'fotos', fotos: [{ uri: 'file:///1.jpg' }] })
      enviarFotosMock.mockReturnValue(new Promise((resolve) => (resolver = resolve)))

      await abrir()
      await screen.findByText('2 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Adicionar fotos' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

      expect(await screen.findByText('Enviando fotos…')).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Remover foto 1' })).toBeDisabled()

      await act(async () => resolver(criarFotos(3)))
      expect(await screen.findByText('3 de 10 fotos')).toBeOnTheScreen()
    })

    it('impede o envio quando a seleção ultrapassa o limite de 10 fotos', async () => {
      responder({ fotos: criarFotos(9) })
      escolherFotosMock.mockResolvedValue({
        tipo: 'fotos',
        fotos: [{ uri: 'file:///1.jpg' }, { uri: 'file:///2.jpg' }],
      })

      await abrir()
      await screen.findByText('9 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Adicionar fotos' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

      expect(
        await screen.findByText('A galeria aceita no máximo 10 fotos. Você pode adicionar mais 1.'),
      ).toBeOnTheScreen()
      expect(enviarFotosMock).not.toHaveBeenCalled()
    })

    it('mostra alerta quando a API recusa o envio', async () => {
      escolherFotosMock.mockResolvedValue({ tipo: 'fotos', fotos: [{ uri: 'file:///grande.jpg' }] })
      enviarFotosMock.mockRejectedValue(new GaleriaError('A foto deve ter no máximo 2 MB.'))

      await abrir()
      await screen.findByText('2 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Adicionar fotos' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('A foto deve ter no máximo 2 MB.')
      expect(screen.getByText('2 de 10 fotos')).toBeOnTheScreen()
    })

    it('mostra alerta quando falha ao preparar as imagens escolhidas', async () => {
      escolherFotosMock.mockResolvedValue({ tipo: 'erro' })

      await abrir()
      await screen.findByText('2 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Adicionar fotos' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Não foi possível usar as fotos escolhidas. Tente novamente.',
      )
      expect(enviarFotosMock).not.toHaveBeenCalled()
    })

    it('avisa quando o acesso à câmera é negado com atalho para os ajustes', async () => {
      const alertaSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
      const ajustesSpy = jest.spyOn(Linking, 'openSettings').mockResolvedValue()
      escolherFotosMock.mockResolvedValue({ tipo: 'sem-permissao' })

      await abrir()
      await screen.findByText('2 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Adicionar fotos' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Tirar foto' }))

      expect(alertaSpy).toHaveBeenCalledWith(
        'Acesso à câmera negado',
        expect.any(String),
        expect.any(Array),
      )
      const botoes = alertaSpy.mock.calls[0][2]
      botoes?.[1]?.onPress?.()
      expect(ajustesSpy).toHaveBeenCalledTimes(1)
    })
  })

  describe('remoção de fotos', () => {
    it('remove a foto após confirmação e atualiza o contador sem recarregar a API', async () => {
      removerFotoMock.mockResolvedValue()

      await abrir()
      await screen.findByText('2 de 10 fotos')
      listarFotosMock.mockClear()

      await fireEvent.press(screen.getByRole('button', { name: 'Remover foto 2' }))
      expect(screen.getByRole('header', { name: 'Remover foto?' })).toBeOnTheScreen()
      expect(screen.getByText(/Deseja remover a foto 2 da galeria\?/)).toBeOnTheScreen()

      await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

      expect(removerFotoMock).toHaveBeenCalledWith('est-1', 'f2')
      expect(await screen.findByText('Foto removida da galeria.')).toBeOnTheScreen()
      expect(screen.getByText('1 de 10 fotos')).toBeOnTheScreen()
      expect(screen.queryByRole('header', { name: 'Remover foto?' })).not.toBeOnTheScreen()
      expect(listarFotosMock).not.toHaveBeenCalled()
    })

    it('passa ao estado vazio ao remover a última foto', async () => {
      responder({ fotos: criarFotos(1) })
      removerFotoMock.mockResolvedValue()

      await abrir()
      await screen.findByText('1 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Remover foto 1' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

      expect(await screen.findByText('Nenhuma foto na galeria')).toBeOnTheScreen()
      expect(screen.getByText('0 de 10 fotos')).toBeOnTheScreen()
    })

    it('mantém a foto quando o gestor cancela a remoção', async () => {
      await abrir()
      await screen.findByText('2 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Remover foto 1' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))

      expect(screen.queryByRole('header', { name: 'Remover foto?' })).not.toBeOnTheScreen()
      expect(removerFotoMock).not.toHaveBeenCalled()
      expect(screen.getByText('2 de 10 fotos')).toBeOnTheScreen()
    })

    it('mostra o erro dentro do painel e preserva a foto quando a remoção falha', async () => {
      removerFotoMock.mockRejectedValue(new GaleriaError('A foto não foi encontrada. Atualize a tela.'))

      await abrir()
      await screen.findByText('2 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Remover foto 1' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Remover' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('A foto não foi encontrada. Atualize a tela.')
      expect(screen.getByRole('header', { name: 'Remover foto?' })).toBeOnTheScreen()
      expect(screen.getByText('2 de 10 fotos')).toBeOnTheScreen()
    })

    it('bloqueia o painel e evita envios duplicados enquanto remove', async () => {
      let resolver!: () => void
      removerFotoMock.mockReturnValue(new Promise((resolve) => (resolver = resolve)))

      await abrir()
      await screen.findByText('2 de 10 fotos')

      await fireEvent.press(screen.getByRole('button', { name: 'Remover foto 1' }))
      const confirmar = screen.getByRole('button', { name: 'Remover' })
      await fireEvent.press(confirmar)
      await fireEvent.press(confirmar)

      expect(removerFotoMock).toHaveBeenCalledTimes(1)
      expect(screen.getByText('Removendo…')).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Fechar painel' })).toBeDisabled()

      await act(async () => resolver())
      expect(await screen.findByText('1 de 10 fotos')).toBeOnTheScreen()
    })
  })

  describe('atualização da tela', () => {
    it('recarrega ao puxar a tela para baixo', async () => {
      await abrir()
      await screen.findByText('2 de 10 fotos')
      listarFotosMock.mockResolvedValue(criarFotos(3))

      const { refreshControl } = screen.getByTestId('fotos-estabelecimento').props
      await act(async () => refreshControl.props.onRefresh())

      expect(await screen.findByText('3 de 10 fotos')).toBeOnTheScreen()
    })

    it('preserva as fotos exibidas quando uma recarga falha', async () => {
      await abrir()
      await screen.findByText('2 de 10 fotos')
      listarFotosMock.mockRejectedValue(new Error('falhou'))

      const { refreshControl } = screen.getByTestId('fotos-estabelecimento').props
      await act(async () => refreshControl.props.onRefresh())

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Não foi possível carregar as fotos. Tente novamente em instantes.',
      )
      expect(screen.getByText('2 de 10 fotos')).toBeOnTheScreen()
    })

    it('recarrega ao voltar para a tela', async () => {
      await abrir()
      await screen.findByText('2 de 10 fotos')

      await act(async () => router.push('/gestor/premios/novo'))
      expect(await screen.findByText('Outra tela')).toBeOnTheScreen()

      listarFotosMock.mockResolvedValue(criarFotos(4))
      await act(async () => router.back())

      expect(await screen.findByText('4 de 10 fotos')).toBeOnTheScreen()
    })
  })
})
