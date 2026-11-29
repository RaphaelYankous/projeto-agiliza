const preset = require('jest-expo/jest-preset')

const ARQUIVOS_JS = '\\.[jt]sx?$'
const [transformadorJs, opcoesJs] = preset.transform[ARQUIVOS_JS]

module.exports = {
  preset: 'jest-expo',
  maxWorkers: 4,
  setupFiles: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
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