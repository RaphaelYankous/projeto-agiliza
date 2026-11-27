import { descontoPorExtenso, faltamPontos, pontos } from './formatoPremio'

describe('formatoPremio', () => {
  it('escreve o desconto por extenso', () => {
    expect(descontoPorExtenso(20)).toBe('20% de desconto')
  })

  it('abrevia os pontos', () => {
    expect(pontos(150)).toBe('150 pts')
  })

  it('não falta nada quando o saldo cobre o prêmio, inclusive igual', () => {
    expect(faltamPontos(320, 150)).toBe(0)
    expect(faltamPontos(150, 150)).toBe(0)
  })

  it('calcula quantos pontos faltam quando o saldo não cobre o prêmio', () => {
    expect(faltamPontos(320, 400)).toBe(80)
  })
})
