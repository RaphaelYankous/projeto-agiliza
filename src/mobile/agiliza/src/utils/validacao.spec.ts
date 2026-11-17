import { validarEmail, validarObrigatorio } from './validacao'

describe('validarObrigatorio', () => {
  it('recusa texto vazio ou só com espaços', () => {
    expect(validarObrigatorio('')).toBe('Campo obrigatório.')
    expect(validarObrigatorio('   ')).toBe('Campo obrigatório.')
    expect(validarObrigatorio('Ana')).toBeUndefined()
  })
})

describe('validarEmail', () => {
  it('exige um e-mail no formato nome@dominio.tld', () => {
    expect(validarEmail('')).toBe('Campo obrigatório.')
    expect(validarEmail('ana@email')).toBe('Informe um e-mail válido.')
    expect(validarEmail('ana email@email.com')).toBe('Informe um e-mail válido.')
    expect(validarEmail(' ana@email.com ')).toBeUndefined()
  })
})
