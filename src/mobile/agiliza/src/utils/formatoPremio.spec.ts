import { descontoPorExtenso, pontos } from './formatoPremio'

describe('formatoPremio', () => {
  it('escreve o desconto por extenso', () => {
    expect(descontoPorExtenso(20)).toBe('20% de desconto')
  })

  it('abrevia os pontos', () => {
    expect(pontos(150)).toBe('150 pts')
  })
})
