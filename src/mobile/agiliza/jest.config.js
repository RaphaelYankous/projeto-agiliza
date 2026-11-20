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
  },
  transform: {
    ...preset.transform,
    [ARQUIVOS_JS]: [transformadorJs, { ...opcoesJs, caller: { ...opcoesJs.caller, supportsReactCompiler: true } }],
  },
}
