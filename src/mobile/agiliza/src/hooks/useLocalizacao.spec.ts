import { act, renderHook, waitFor } from '@testing-library/react-native'
import * as Location from 'expo-location'
import { LIMITE_POSICAO_MS, useLocalizacao } from './useLocalizacao'

const consultarMock = jest.mocked(Location.getForegroundPermissionsAsync)
const pedirMock = jest.mocked(Location.requestForegroundPermissionsAsync)
const posicaoMock = jest.mocked(Location.getCurrentPositionAsync)

type Permissao = Awaited<ReturnType<typeof Location.getForegroundPermissionsAsync>>

function permissao(status: 'granted' | 'denied' | 'undetermined', canAskAgain = true): Permissao {
  return { status, granted: status === 'granted', canAskAgain, expires: 'never' } as Permissao
}

function local(latitude: number, longitude: number) {
  return { coords: { latitude, longitude }, timestamp: 0 } as Location.LocationObject
}

async function montar() {
  const { result } = await renderHook(() => useLocalizacao())
  return result
}

describe('useLocalizacao', () => {
  beforeEach(() => {
    consultarMock.mockReset().mockResolvedValue(permissao('granted'))
    pedirMock.mockReset().mockResolvedValue(permissao('granted'))
    posicaoMock.mockReset().mockResolvedValue(local(-19.92, -43.94))
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('começa carregando e devolve a posição com a permissão já concedida, sem pedir de novo', async () => {
    const result = await montar()

    await waitFor(() => expect(result.current.carregando).toBe(false))
    expect(result.current.posicao).toEqual({ latitude: -19.92, longitude: -43.94 })
    expect(pedirMock).not.toHaveBeenCalled()
    expect(posicaoMock).toHaveBeenCalledWith({ accuracy: Location.Accuracy.Low })
  })

  it('pede a permissão quando ainda não há resposta', async () => {
    consultarMock.mockResolvedValue(permissao('undetermined'))
    const result = await montar()

    await waitFor(() => expect(result.current.carregando).toBe(false))
    expect(pedirMock).toHaveBeenCalledTimes(1)
    expect(result.current.posicao).toEqual({ latitude: -19.92, longitude: -43.94 })
  })

  it('fica carregando enquanto a janela de permissão não é respondida', async () => {
    consultarMock.mockResolvedValue(permissao('undetermined'))
    pedirMock.mockReturnValue(new Promise(() => {}))
    const result = await montar()

    await waitFor(() => expect(pedirMock).toHaveBeenCalled())
    expect(result.current.carregando).toBe(true)
    expect(posicaoMock).not.toHaveBeenCalled()
  })

  it('não pede a posição quando a permissão é recusada na janela', async () => {
    consultarMock.mockResolvedValue(permissao('undetermined'))
    pedirMock.mockResolvedValue(permissao('denied'))
    const result = await montar()

    await waitFor(() => expect(result.current.carregando).toBe(false))
    expect(result.current.posicao).toBeNull()
    expect(posicaoMock).not.toHaveBeenCalled()
  })

  it('não pede a permissão de novo quando ela já foi negada', async () => {
    consultarMock.mockResolvedValue(permissao('denied'))
    const result = await montar()

    await waitFor(() => expect(result.current.carregando).toBe(false))
    expect(result.current.posicao).toBeNull()
    expect(pedirMock).not.toHaveBeenCalled()
    expect(posicaoMock).not.toHaveBeenCalled()
  })

  it('devolve sem posição quando o aparelho não consegue obtê-la', async () => {
    posicaoMock.mockRejectedValue(new Error('GPS desligado'))
    const result = await montar()

    await waitFor(() => expect(result.current.carregando).toBe(false))
    expect(result.current.posicao).toBeNull()
  })

  it('devolve sem posição quando a consulta da permissão falha', async () => {
    consultarMock.mockRejectedValue(new Error('falha'))
    const result = await montar()

    await waitFor(() => expect(result.current.carregando).toBe(false))
    expect(result.current.posicao).toBeNull()
  })

  it('desiste da posição depois de 10 segundos', async () => {
    jest.useFakeTimers()
    posicaoMock.mockReturnValue(new Promise(() => {}))
    const result = await montar()

    await act(async () => jest.advanceTimersByTime(LIMITE_POSICAO_MS - 1))
    expect(result.current.carregando).toBe(true)

    await act(async () => jest.advanceTimersByTime(1))
    expect(result.current.carregando).toBe(false)
    expect(result.current.posicao).toBeNull()
  })

  it('pede a posição uma vez só', async () => {
    const { result, rerender } = await renderHook(() => useLocalizacao())
    await waitFor(() => expect(result.current.carregando).toBe(false))

    await rerender({})

    expect(posicaoMock).toHaveBeenCalledTimes(1)
  })

  describe('solicitar', () => {
    async function montarSemPosicao() {
      consultarMock.mockResolvedValue(permissao('denied'))
      const result = await montar()
      await waitFor(() => expect(result.current.carregando).toBe(false))
      return result
    }

    it('pede de novo quando o sistema ainda deixa e devolve a posição', async () => {
      const result = await montarSemPosicao()
      pedirMock.mockResolvedValue(permissao('granted'))
      const aoConceder = jest.fn()

      let resultado
      await act(async () => {
        resultado = await result.current.solicitar('pedir', aoConceder)
      })

      expect(resultado).toBe('obtida')
      expect(pedirMock).toHaveBeenCalledTimes(1)
      expect(aoConceder).toHaveBeenCalledTimes(1)
      expect(result.current.posicao).toEqual({ latitude: -19.92, longitude: -43.94 })
    })

    it('devolve recusada quando a janela é recusada de novo', async () => {
      const result = await montarSemPosicao()
      pedirMock.mockResolvedValue(permissao('denied'))
      const aoConceder = jest.fn()

      let resultado
      await act(async () => {
        resultado = await result.current.solicitar('pedir', aoConceder)
      })

      expect(resultado).toBe('recusada')
      expect(aoConceder).not.toHaveBeenCalled()
      expect(result.current.posicao).toBeNull()
    })

    it('devolve bloqueada sem pedir quando o sistema não deixa mais perguntar', async () => {
      consultarMock.mockResolvedValue(permissao('denied', false))
      const result = await montar()
      await waitFor(() => expect(result.current.carregando).toBe(false))

      let resultado
      await act(async () => {
        resultado = await result.current.solicitar('pedir')
      })

      expect(resultado).toBe('bloqueada')
      expect(pedirMock).not.toHaveBeenCalled()
    })

    it('devolve falhou quando a posição falha com a permissão concedida', async () => {
      const result = await montarSemPosicao()
      pedirMock.mockResolvedValue(permissao('granted'))
      posicaoMock.mockRejectedValue(new Error('GPS desligado'))

      let resultado
      await act(async () => {
        resultado = await result.current.solicitar('pedir')
      })

      expect(resultado).toBe('falhou')
      expect(result.current.posicao).toBeNull()
    })

    it('só consulta a permissão no modo consultar, sem pedir', async () => {
      const result = await montarSemPosicao()

      let resultado
      await act(async () => {
        resultado = await result.current.solicitar('consultar')
      })
      expect(resultado).toBe('recusada')
      expect(pedirMock).not.toHaveBeenCalled()

      consultarMock.mockResolvedValue(permissao('granted'))
      await act(async () => {
        resultado = await result.current.solicitar('consultar')
      })
      expect(resultado).toBe('obtida')
      expect(result.current.posicao).toEqual({ latitude: -19.92, longitude: -43.94 })
    })
  })
})
