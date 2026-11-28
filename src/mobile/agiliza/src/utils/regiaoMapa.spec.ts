import type { EstabelecimentoBusca } from '@/services/estabelecimentoService'
import {
  REGIAO_PADRAO,
  chaveDosPontos,
  coordenada,
  pontosValidos,
  regiaoDosEstabelecimentos,
} from './regiaoMapa'

function estabelecimento(id: string, latitude: unknown, longitude: unknown): EstabelecimentoBusca {
  return {
    id,
    nome: `Salão ${id}`,
    endereco: 'Rua A, 10',
    latitude: latitude as number,
    longitude: longitude as number,
    distanciaKm: null,
    avaliacaoMedia: null,
    totalAvaliacoes: 0,
  }
}

describe('coordenada', () => {
  it('aceita números e textos numéricos', () => {
    expect(coordenada(-19.9)).toBe(-19.9)
    expect(coordenada('-43.94')).toBe(-43.94)
  })

  it('descarta valores ausentes, vazios e inválidos', () => {
    expect(coordenada(null)).toBeNull()
    expect(coordenada(undefined)).toBeNull()
    expect(coordenada('')).toBeNull()
    expect(coordenada('abc')).toBeNull()
  })
})

describe('regiaoDosEstabelecimentos', () => {
  it('usa a região padrão sem resultados', () => {
    expect(regiaoDosEstabelecimentos([])).toEqual(REGIAO_PADRAO)
  })

  it('usa a região padrão quando nenhum resultado tem coordenadas válidas', () => {
    expect(
      regiaoDosEstabelecimentos([estabelecimento('1', null, null), estabelecimento('2', '', 'abc')]),
    ).toEqual(REGIAO_PADRAO)
  })

  it('centraliza um ponto só com zoom de bairro', () => {
    const regiao = regiaoDosEstabelecimentos([estabelecimento('1', -19.9, -43.9)])

    expect(regiao.latitude).toBe(-19.9)
    expect(regiao.longitude).toBe(-43.9)
    expect(regiao.latitudeDelta).toBeCloseTo(0.064)
    expect(regiao.longitudeDelta).toBeCloseTo(0.064)
  })

  it('enquadra os extremos de vários pontos com margem', () => {
    const regiao = regiaoDosEstabelecimentos([
      estabelecimento('1', -19.8, -44.0),
      estabelecimento('2', '-20.0', '-43.8'),
      estabelecimento('3', -19.9, -43.9),
    ])

    expect(regiao.latitude).toBeCloseTo(-19.9)
    expect(regiao.longitude).toBeCloseTo(-43.9)
    expect(regiao.latitudeDelta).toBeCloseTo(0.32)
    expect(regiao.longitudeDelta).toBeCloseTo(0.32)
  })

  it('ignora os resultados sem coordenadas no enquadramento', () => {
    expect(
      regiaoDosEstabelecimentos([estabelecimento('1', -19.9, -43.9), estabelecimento('2', null, null)]),
    ).toEqual(regiaoDosEstabelecimentos([estabelecimento('1', -19.9, -43.9)]))
  })
})

describe('chaveDosPontos', () => {
  const primeiro = estabelecimento('1', -19.9, -43.9)
  const segundo = estabelecimento('2', -19.8, -43.8)

  it('não muda quando só a ordem muda', () => {
    expect(chaveDosPontos(pontosValidos([primeiro, segundo]))).toBe(
      chaveDosPontos(pontosValidos([segundo, primeiro])),
    )
  })

  it('não muda quando entra um resultado sem coordenadas', () => {
    expect(chaveDosPontos(pontosValidos([primeiro, estabelecimento('3', null, null)]))).toBe(
      chaveDosPontos(pontosValidos([primeiro])),
    )
  })

  it('muda quando entra outro ponto válido', () => {
    expect(chaveDosPontos(pontosValidos([primeiro, segundo]))).not.toBe(
      chaveDosPontos(pontosValidos([primeiro])),
    )
  })
})
