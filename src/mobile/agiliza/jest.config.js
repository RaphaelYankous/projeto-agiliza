const preset = require('jest-expo/jest-preset')

const ARQUIVOS_JS = '\\.[jt]sx?$'
const [transformadorJs, opcoesJs] = preset.transform[ARQUIVOS_JS]

// O preset ignora tudo em node_modules, exceto a lista abaixo. O
// cpf-cnpj-validator precisa ser transformado porque a condição
// "react-native" das exports dele aponta para o build ESM.
const IGNORADOS = preset.transformIgnorePatterns.map((padrao) =>
  padrao.includes('standard-navigation')
    ? padrao.replace('standard-navigation)', 'standard-navigation|cpf-cnpj-validator)')
    : padrao,
)

module.exports = {
  preset: 'jest-expo',
  maxWorkers: 4,
  setupFiles: ['<rootDir>/jest.setup.ts'],
  transformIgnorePatterns: IGNORADOS,
  moduleNameMapper: {
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  transform: {
    ...preset.transform,
    [ARQUIVOS_JS]: [transformadorJs, { ...opcoesJs, caller: { ...opcoesJs.caller, supportsReactCompiler: true } }],
  },
}