// Entrada de `react-native-reanimated` no Jest. Fica separada do mock em si porque o
// expo-router/testing-library faz jest.mock dela carregando `react-native-reanimated/mock`
// lá dentro: se os dois caminhos fossem o mesmo arquivo, a fábrica entraria em recursão.
export * from './reanimadoFalso'
export { default } from './reanimadoFalso'
