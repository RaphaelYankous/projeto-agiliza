import { servicosVisiveis } from './formatoProfissional'

describe('servicosVisiveis', () => {
  it('não mostra nada sem serviços', () => {
    expect(servicosVisiveis([])).toEqual({ visiveis: [], restantes: 0 })
  })

  it('mostra todos quando são até 3', () => {
    expect(servicosVisiveis(['a', 'b', 'c'])).toEqual({ visiveis: ['a', 'b', 'c'], restantes: 0 })
  })

  it('mostra os 3 primeiros e conta os demais', () => {
    expect(servicosVisiveis(['a', 'b', 'c', 'd', 'e'])).toEqual({ visiveis: ['a', 'b', 'c'], restantes: 2 })
  })
})
