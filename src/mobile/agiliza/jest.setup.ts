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
