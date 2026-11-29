import 'react-native-gesture-handler/jestSetup'

jest.mock('@gorhom/bottom-sheet', () => jest.requireActual('@gorhom/bottom-sheet/mock'))

jest.mock('react-native-keyboard-controller', () => jest.requireActual('react-native-keyboard-controller/jest'))

jest.mock('react-native-maps', () => {
  const React = jest.requireActual('react') as typeof import('react')
  const { View } = jest.requireActual('react-native') as typeof import('react-native')
  class MapView extends React.Component<{ children?: React.ReactNode }> {
    animateToRegion() {}
    fitToCoordinates() {}
    render() {
      const { children, ...props } = this.props
      return React.createElement(View, { ...props, testID: 'mapa' }, children)
    }
  }
  const Marker = ({ children, ...props }: { children?: React.ReactNode }) =>
    React.createElement(View, { ...props, testID: 'marcador' }, children)

  return { __esModule: true, default: MapView, MapView, Marker }
})

jest.mock('expo-location', () => {
  const negada = { status: 'denied', granted: false, canAskAgain: false, expires: 'never' }
  return {
    PermissionStatus: { GRANTED: 'granted', DENIED: 'denied', UNDETERMINED: 'undetermined' },
    Accuracy: { Lowest: 1, Low: 2, Balanced: 3, High: 4, Highest: 5, BestForNavigation: 6 },
    getForegroundPermissionsAsync: jest.fn(async () => negada),
    requestForegroundPermissionsAsync: jest.fn(async () => negada),
    getCurrentPositionAsync: jest.fn(async () => {
      throw new Error('Localização indisponível')
    }),
  }
})

jest.mock('react-native-gesture-image-viewer', () => {
  const React = jest.requireActual('react') as typeof import('react')
  const { View } = jest.requireActual('react-native') as typeof import('react-native')
  let estado = { currentIndex: 0, totalCount: 0 }
  const ouvintes = new Set<() => void>()
  const assinar = (ouvinte: () => void) => {
    ouvintes.add(ouvinte)
    return () => ouvintes.delete(ouvinte)
  }

  function GestureViewer({
    data,
    initialIndex = 0,
    renderItem,
    ...props
  }: {
    data: unknown[]
    initialIndex?: number
    renderItem: (item: unknown, index: number, info: object) => React.ReactElement
  }) {
    'use no memo'
    const [indice, setIndice] = React.useState(initialIndex)
    React.useLayoutEffect(() => {
      estado = { currentIndex: indice, totalCount: data.length }
      ouvintes.forEach((ouvinte) => ouvinte())
    }, [indice, data.length])
    return React.createElement(
      View as unknown as React.ComponentType<Record<string, unknown>>,
      { ...props, data, initialIndex, testID: 'visualizador', onIrPara: setIndice },
      renderItem(data[indice], indice, { isActive: true, setItemDimensions: () => undefined }),
    )
  }

  function useGestureViewerState() {
    'use no memo'
    return React.useSyncExternalStore(assinar, () => estado)
  }

  return { GestureViewer, useGestureViewerState }
})
