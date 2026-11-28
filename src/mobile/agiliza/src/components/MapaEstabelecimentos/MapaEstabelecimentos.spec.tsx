import { fireEvent, render, screen } from '@testing-library/react-native'
import MapView from 'react-native-maps'
import type { EstabelecimentoBusca } from '@/services/estabelecimentoService'
import { REGIAO_PADRAO, pontosValidos, regiaoDosEstabelecimentos, regiaoDosPontos } from '@/utils/regiaoMapa'
import { MapaEstabelecimentos } from './MapaEstabelecimentos'

function estabelecimento(id: string, latitude: number | null, longitude: number | null): EstabelecimentoBusca {
  return {
    id,
    nome: `Salão ${id}`,
    endereco: `Rua ${id}, 10`,
    latitude: latitude as number,
    longitude: longitude as number,
    distanciaKm: null,
    avaliacaoMedia: null,
    totalAvaliacoes: 0,
  }
}

const centro = estabelecimento('1', -19.92, -43.94)
const savassi = estabelecimento('2', -19.94, -43.93)
const pampulha = estabelecimento('3', -19.85, -43.97)
const semCoordenadas = estabelecimento('4', null, null)

const mapa = () => screen.getByTestId('mapa', { includeHiddenElements: true })
const marcadores = () => screen.queryAllByTestId('marcador', { includeHiddenElements: true })

let animarAteARegiao: jest.SpyInstance

beforeEach(() => {
  animarAteARegiao = jest.spyOn(MapView.prototype, 'animateToRegion')
})

afterEach(() => {
  animarAteARegiao.mockRestore()
})

describe('MapaEstabelecimentos', () => {
  it('abre na região dos resultados com um marcador por resultado com coordenadas', async () => {
    await render(<MapaEstabelecimentos estabelecimentos={[centro, savassi, semCoordenadas]} />)

    expect(mapa()).toHaveProp('initialRegion', regiaoDosEstabelecimentos([centro, savassi]))
    expect(marcadores()).toHaveLength(2)
    expect(marcadores()[0]).toHaveProp('title', 'Salão 1')
    expect(marcadores()[0]).toHaveProp('description', 'Rua 1, 10')
  })

  it('não move o mapa quando fica pronto sem mudança desde a montagem', async () => {
    await render(<MapaEstabelecimentos estabelecimentos={[centro]} />)
    await fireEvent(mapa(), 'mapReady')

    expect(animarAteARegiao).not.toHaveBeenCalled()
  })

  it('desliza até os novos resultados quando o conjunto muda', async () => {
    await render(<MapaEstabelecimentos estabelecimentos={[centro]} />)
    await fireEvent(mapa(), 'mapReady')

    await screen.rerender(<MapaEstabelecimentos estabelecimentos={[savassi, pampulha]} />)

    expect(animarAteARegiao).toHaveBeenCalledTimes(1)
    expect(animarAteARegiao).toHaveBeenCalledWith(regiaoDosEstabelecimentos([savassi, pampulha]), 500)
  })

  it('não move o mapa quando só a ordem dos resultados muda', async () => {
    await render(<MapaEstabelecimentos estabelecimentos={[centro, savassi]} />)
    await fireEvent(mapa(), 'mapReady')

    await screen.rerender(<MapaEstabelecimentos estabelecimentos={[savassi, centro, semCoordenadas]} />)

    expect(animarAteARegiao).not.toHaveBeenCalled()
  })

  it('volta à região padrão quando não sobra resultado com coordenadas', async () => {
    await render(<MapaEstabelecimentos estabelecimentos={[centro, savassi]} />)
    await fireEvent(mapa(), 'mapReady')

    await screen.rerender(<MapaEstabelecimentos estabelecimentos={[semCoordenadas]} />)

    expect(animarAteARegiao).toHaveBeenCalledWith(REGIAO_PADRAO, 500)
    expect(marcadores()).toHaveLength(0)
  })

  it('espera o mapa ficar pronto para ir até os resultados que chegaram antes', async () => {
    await render(<MapaEstabelecimentos estabelecimentos={[]} />)
    expect(mapa()).toHaveProp('initialRegion', REGIAO_PADRAO)

    await screen.rerender(<MapaEstabelecimentos estabelecimentos={[centro, pampulha]} />)
    expect(animarAteARegiao).not.toHaveBeenCalled()

    await fireEvent(mapa(), 'mapReady')
    expect(animarAteARegiao).toHaveBeenCalledTimes(1)
    expect(animarAteARegiao).toHaveBeenCalledWith(regiaoDosEstabelecimentos([centro, pampulha]), 500)
  })

  describe('cliente', () => {
    const cliente = { latitude: -19.8, longitude: -44.1 }

    it('mostra o ponto azul do cliente sem o botão "minha localização"', async () => {
      await render(<MapaEstabelecimentos estabelecimentos={[centro]} cliente={cliente} />)

      expect(mapa()).toHaveProp('showsUserLocation', true)
      expect(mapa()).toHaveProp('showsMyLocationButton', false)
    })

    it('não mostra o ponto azul sem o cliente', async () => {
      await render(<MapaEstabelecimentos estabelecimentos={[centro]} cliente={null} />)

      expect(mapa()).toHaveProp('showsUserLocation', false)
    })

    it('abre enquadrando o cliente e os resultados', async () => {
      await render(<MapaEstabelecimentos estabelecimentos={[centro, savassi]} cliente={cliente} />)

      expect(mapa()).toHaveProp('initialRegion', regiaoDosPontos(pontosValidos([centro, savassi]), cliente))
    })

    it('abre centralizado no cliente sem resultados com coordenadas', async () => {
      await render(<MapaEstabelecimentos estabelecimentos={[semCoordenadas]} cliente={cliente} />)

      expect(mapa()).toHaveProp('initialRegion', regiaoDosPontos([], cliente))
      expect(marcadores()).toHaveLength(0)
    })

    it('desliza para incluir o cliente quando a posição chega depois', async () => {
      await render(<MapaEstabelecimentos estabelecimentos={[centro, savassi]} cliente={null} />)
      await fireEvent(mapa(), 'mapReady')

      await screen.rerender(<MapaEstabelecimentos estabelecimentos={[centro, savassi]} cliente={cliente} />)

      expect(animarAteARegiao).toHaveBeenCalledTimes(1)
      expect(animarAteARegiao).toHaveBeenCalledWith(regiaoDosPontos(pontosValidos([centro, savassi]), cliente), 500)
    })
  })
})
