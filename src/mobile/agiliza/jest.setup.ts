import 'react-native-gesture-handler/jestSetup'

jest.mock('@gorhom/bottom-sheet', () => jest.requireActual('@gorhom/bottom-sheet/mock'))

jest.mock('react-native-keyboard-controller', () => jest.requireActual('react-native-keyboard-controller/jest'))

jest.mock('react-native-maps', () => {
  const React = jest.requireActual('react') as typeof import('react')
  const { View } = jest.requireActual('react-native') as typeof import('react-native')
  const componente = ({ children, ...props }: { children?: React.ReactNode }) =>
    React.createElement(View, props, children)

  return { __esModule: true, default: componente, MapView: componente, Marker: componente }
})
