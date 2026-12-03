const preset = require('jest-expo/jest-preset')

const ARQUIVOS_JS = '\\.[jt]sx?$'
const [transformadorJs, opcoesJs] = preset.transform[ARQUIVOS_JS]

module.exports = {
  preset: 'jest-expo',
  maxWorkers: 4,
  setupFiles: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    // Sem runtime nativo no Jest: worklets usa o mock oficial e o Reanimated 4, um mock próprio
    // (vale também para módulos carregados fora do jest.mock do setup).
    '^react-native-reanimated$': '<rootDir>/src/testes/reanimadoEntrada.ts',
    '^react-native-reanimated/mock$': '<rootDir>/src/testes/reanimadoFalso.ts',
    '^react-native-worklets$': '<rootDir>/node_modules/react-native-worklets/lib/module/mock.js',
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
    // A condição "react-native" das exports da lib aponta para o build ESM,
    // que o Jest (CommonJS) não carrega; o build .cjs é o mesmo código.
    '^cpf-cnpj-validator$': '<rootDir>/node_modules/cpf-cnpj-validator/dist/index.cjs',
  },
  transform: {
    ...preset.transform,
    [ARQUIVOS_JS]: [transformadorJs, { ...opcoesJs, caller: { ...opcoesJs.caller, supportsReactCompiler: true } }],
  },
}