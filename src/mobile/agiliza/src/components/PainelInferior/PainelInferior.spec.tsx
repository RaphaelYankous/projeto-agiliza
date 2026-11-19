import { BottomSheetModal } from '@gorhom/bottom-sheet'
import { render, screen } from '@testing-library/react-native'
import { BackHandler, Text, type NativeEventSubscription } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { PainelInferior } from './PainelInferior'

const METRICAS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, right: 0, bottom: 34, left: 0 },
}

type Instancia = {
  props: {
    onDismiss?: () => void
    enablePanDownToClose?: boolean
    backdropComponent: (props: object) => { props: { pressBehavior?: string } }
  }
}

function painel(visivel: boolean, aoFechar: () => void, bloqueado?: boolean) {
  return (
    <SafeAreaProvider initialMetrics={METRICAS}>
      <PainelInferior visivel={visivel} aoFechar={aoFechar} bloqueado={bloqueado}>
        <Text>Conteúdo do painel</Text>
      </PainelInferior>
    </SafeAreaProvider>
  )
}

describe('PainelInferior', () => {
  let present: jest.SpyInstance
  let dismiss: jest.SpyInstance
  let voltar: jest.SpyInstance
  let remover: jest.Mock

  beforeEach(() => {
    present = jest.spyOn(BottomSheetModal.prototype, 'present')
    dismiss = jest.spyOn(BottomSheetModal.prototype, 'dismiss')
    remover = jest.fn()
    voltar = jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation(() => ({ remove: remover }) as unknown as NativeEventSubscription)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  function voltarDoAndroid(): boolean | null | undefined {
    const [, aoVoltar] = voltar.mock.calls.at(-1)
    return aoVoltar()
  }

  it('mostra o conteúdo', async () => {
    await render(painel(true, jest.fn()))

    expect(screen.getByText('Conteúdo do painel')).toBeOnTheScreen()
  })

  it('não chama a lib ao montar fechado', async () => {
    await render(painel(false, jest.fn()))

    expect(present).not.toHaveBeenCalled()
    expect(dismiss).not.toHaveBeenCalled()
  })

  it('abre o painel quando fica visível e fecha quando deixa de ser', async () => {
    await render(painel(false, jest.fn()))

    await screen.rerender(painel(true, jest.fn()))
    expect(present).toHaveBeenCalledTimes(1)

    await screen.rerender(painel(false, jest.fn()))
    expect(dismiss).toHaveBeenCalledTimes(1)
  })

  it('não fecha de novo o painel que a lib já fechou e abre outra vez depois', async () => {
    let instancia: Instancia | undefined
    present.mockImplementation(function (this: Instancia) {
      instancia = this
    })
    const aoFechar = jest.fn()
    await render(painel(true, aoFechar))

    instancia?.props.onDismiss?.()
    await screen.rerender(painel(false, aoFechar))
    await screen.rerender(painel(true, aoFechar))

    expect(aoFechar).toHaveBeenCalledTimes(1)
    expect(dismiss).not.toHaveBeenCalled()
    expect(present).toHaveBeenCalledTimes(2)
  })

  it('fecha pelo voltar do Android enquanto está aberto', async () => {
    const aoFechar = jest.fn()
    await render(painel(true, aoFechar))

    expect(voltar).toHaveBeenCalledWith('hardwareBackPress', expect.any(Function))
    expect(voltarDoAndroid()).toBe(true)
    expect(aoFechar).toHaveBeenCalledTimes(1)
  })

  it('não trata o voltar do Android com o painel fechado', async () => {
    const aoFechar = jest.fn()
    await render(painel(true, aoFechar))

    await screen.rerender(painel(false, aoFechar))

    expect(remover).toHaveBeenCalledTimes(1)
    expect(voltar).toHaveBeenCalledTimes(1)
  })

  it('fecha pelo fundo escurecido e pelo arrasto quando não está bloqueado', async () => {
    let instancia: Instancia | undefined
    present.mockImplementation(function (this: Instancia) {
      instancia = this
    })
    await render(painel(true, jest.fn()))

    expect(instancia?.props.enablePanDownToClose).toBe(true)
    expect(instancia?.props.backdropComponent({}).props.pressBehavior).toBe('close')
  })

  it('não fecha pelo voltar do Android, pelo fundo escurecido nem pelo arrasto enquanto está bloqueado', async () => {
    let instancia: Instancia | undefined
    present.mockImplementation(function (this: Instancia) {
      instancia = this
    })
    const aoFechar = jest.fn()
    await render(painel(true, aoFechar, true))

    expect(voltarDoAndroid()).toBe(true)
    expect(aoFechar).not.toHaveBeenCalled()
    expect(instancia?.props.enablePanDownToClose).toBe(false)
    expect(instancia?.props.backdropComponent({}).props.pressBehavior).toBe('none')
  })
})
