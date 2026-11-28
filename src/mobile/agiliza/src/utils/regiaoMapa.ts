import type { Region } from 'react-native-maps'
import type { Posicao } from '@/hooks/useLocalizacao'
import type { EstabelecimentoBusca } from '@/services/estabelecimentoService'

export type PontoMapa = {
  estabelecimento: EstabelecimentoBusca
  latitude: number
  longitude: number
}

export const REGIAO_PADRAO: Region = {
  latitude: -19.92,
  longitude: -43.94,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
}

const DELTA_MINIMO = 0.04
const MARGEM = 1.6

export function coordenada(valor: number | string | null | undefined): number | null {
  if (valor === null || valor === undefined || valor === '') return null
  const numero = Number(valor)
  return Number.isFinite(numero) ? numero : null
}

export function pontosValidos(estabelecimentos: EstabelecimentoBusca[]): PontoMapa[] {
  return estabelecimentos.flatMap((estabelecimento) => {
    const latitude = coordenada(estabelecimento.latitude)
    const longitude = coordenada(estabelecimento.longitude)
    return latitude === null || longitude === null ? [] : [{ estabelecimento, latitude, longitude }]
  })
}

export function regiaoDosPontos(pontos: PontoMapa[], cliente?: Posicao | null): Region {
  const coordenadas: Posicao[] = cliente ? [...pontos, cliente] : pontos
  if (coordenadas.length === 0) return REGIAO_PADRAO

  const latitudes = coordenadas.map(({ latitude }) => latitude)
  const longitudes = coordenadas.map(({ longitude }) => longitude)
  const menorLatitude = Math.min(...latitudes)
  const maiorLatitude = Math.max(...latitudes)
  const menorLongitude = Math.min(...longitudes)
  const maiorLongitude = Math.max(...longitudes)

  return {
    latitude: (menorLatitude + maiorLatitude) / 2,
    longitude: (menorLongitude + maiorLongitude) / 2,
    latitudeDelta: Math.max(maiorLatitude - menorLatitude, DELTA_MINIMO) * MARGEM,
    longitudeDelta: Math.max(maiorLongitude - menorLongitude, DELTA_MINIMO) * MARGEM,
  }
}

export function regiaoDosEstabelecimentos(estabelecimentos: EstabelecimentoBusca[]): Region {
  return regiaoDosPontos(pontosValidos(estabelecimentos))
}

export function chaveDosPontos(pontos: PontoMapa[], cliente?: Posicao | null): string {
  const chave = pontos
    .map(({ estabelecimento, latitude, longitude }) => `${estabelecimento.id}:${latitude},${longitude}`)
    .sort()
    .join('|')
  return cliente ? `${chave}|cliente:${cliente.latitude},${cliente.longitude}` : chave
}
