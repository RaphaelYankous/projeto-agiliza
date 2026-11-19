import { formatarPreco } from './formatacao'

describe('formatarPreco', () => {
  it('formata centavos em reais', () => {
    expect(formatarPreco(4500)).toMatch(/^R\$\s45,00$/)
    expect(formatarPreco(123456)).toMatch(/^R\$\s1\.234,56$/)
  })
})
