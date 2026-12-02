import { formatarDataHora, formatarDataHoraCompleta, formatarPreco, formatarPrecoCompacto } from './formatacao'

describe('formatarPreco', () => {
  it('formata centavos em reais', () => {
    expect(formatarPreco(4500)).toMatch(/^R\$\s45,00$/)
    expect(formatarPreco(123456)).toMatch(/^R\$\s1\.234,56$/)
  })
})

describe('formatarDataHora', () => {
  const agora = new Date(2026, 8, 3, 9, 0)

  it('mostra "Hoje, HH:MM" para agendamentos do dia atual', () => {
    expect(formatarDataHora(new Date(2026, 8, 3, 10, 30).toISOString(), agora)).toBe('Hoje, 10:30')
  })

  it('mostra "DD/MM, HH:MM" para outros dias do mesmo ano', () => {
    expect(formatarDataHora(new Date(2026, 8, 5, 15, 0).toISOString(), agora)).toBe('05/09, 15:00')
  })

  it('inclui o ano quando o agendamento é de outro ano', () => {
    expect(formatarDataHora(new Date(2027, 0, 12, 9, 5).toISOString(), agora)).toBe('12/01/2027, 09:05')
  })

  it('devolve texto vazio quando a data é inválida', () => {
    expect(formatarDataHora('data-invalida', agora)).toBe('')
  })
})

describe('formatarDataHoraCompleta', () => {
  it('mostra a data completa e o horário, no fuso do aparelho', () => {
    expect(formatarDataHoraCompleta(new Date(2026, 10, 5, 9, 7).toISOString())).toBe('05/11/2026 às 09:07')
  })

  it('devolve texto vazio quando a data é inválida', () => {
    expect(formatarDataHoraCompleta('data-invalida')).toBe('')
  })
})

describe('formatarPrecoCompacto', () => {
  it.each([
    [899000, formatarPreco(899000)],
    [3248550, 'R$ 32,5 mil'],
    [125000000, 'R$ 1,3 mi'],
  ])('formata %i centavos como %s', (centavos, esperado) => {
    expect(formatarPrecoCompacto(centavos)).toBe(esperado)
  })
})
