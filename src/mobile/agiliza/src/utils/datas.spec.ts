import { dataDeHoje, formatarData, formatarDataCurta, formatarParaISO } from './datas'

describe('datas', () => {
  it('devolve a data local de hoje no formato da API', () => {
    expect(dataDeHoje(new Date(2026, 10, 22, 23, 59))).toBe('2026-11-22')
    expect(dataDeHoje(new Date(2030, 0, 5, 0, 1))).toBe('2030-01-05')
  })

  it('formata a data da API com e sem o ano', () => {
    expect(formatarData('2030-10-21')).toBe('21/10/2030')
    expect(formatarDataCurta('2030-10-21')).toBe('21/10')
  })

  it('converte a data local para ISO sem deslocar o dia pelo fuso', () => {
    const data = new Date(2030, 0, 5, 23, 59)
    expect(formatarParaISO(data)).toBe('2030-01-05')
    expect(dataDeHoje(data)).toBe(formatarParaISO(data))
    expect(formatarParaISO(new Date(2028, 1, 29))).toBe('2028-02-29')
  })
})
