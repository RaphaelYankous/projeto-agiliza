import { dataDeHoje, formatarData, formatarDataCurta } from './datas'

describe('datas', () => {
  it('devolve a data local de hoje no formato da API', () => {
    expect(dataDeHoje(new Date(2026, 10, 22, 23, 59))).toBe('2026-11-22')
    expect(dataDeHoje(new Date(2030, 0, 5, 0, 1))).toBe('2030-01-05')
  })

  it('formata a data da API com e sem o ano', () => {
    expect(formatarData('2030-10-21')).toBe('21/10/2030')
    expect(formatarDataCurta('2030-10-21')).toBe('21/10')
  })
})
