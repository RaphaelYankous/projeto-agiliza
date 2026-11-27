import MapView, { Marker, type Region } from 'react-native-maps'
import { StyleSheet, View } from 'react-native'
import type { EstabelecimentoBusca } from '@/services/estabelecimentoService'

type Props = {
  estabelecimentos: EstabelecimentoBusca[]
}

const REGIAO_PADRAO: Region = {
  latitude: -19.92,
  longitude: -43.94,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
}

function coordenada(valor: number | string | null | undefined): number | null {
  const numero = Number(valor)
  return Number.isFinite(numero) ? numero : null
}

function regiaoDosEstabelecimentos(estabelecimentos: EstabelecimentoBusca[]): Region {
  const validos = estabelecimentos
    .map((estabelecimento) => ({
      estabelecimento,
      latitude: coordenada(estabelecimento.latitude),
      longitude: coordenada(estabelecimento.longitude),
    }))
    .filter(
      (item): item is typeof item & { latitude: number; longitude: number } =>
        item.latitude !== null && item.longitude !== null,
    )

  if (validos.length === 0) return REGIAO_PADRAO

  const latitudes = validos.map(({ latitude }) => latitude)
  const longitudes = validos.map(({ longitude }) => longitude)
  const menorLatitude = Math.min(...latitudes)
  const maiorLatitude = Math.max(...latitudes)
  const menorLongitude = Math.min(...longitudes)
  const maiorLongitude = Math.max(...longitudes)

  return {
    latitude: (menorLatitude + maiorLatitude) / 2,
    longitude: (menorLongitude + maiorLongitude) / 2,
    latitudeDelta: Math.max(maiorLatitude - menorLatitude, 0.04) * 1.6,
    longitudeDelta: Math.max(maiorLongitude - menorLongitude, 0.04) * 1.6,
  }
}

export function MapaEstabelecimentos({ estabelecimentos }: Props) {
  const regiao = regiaoDosEstabelecimentos(estabelecimentos)

  return (
    <View
      accessible
      accessibilityLabel="Mapa dos estabelecimentos"
      style={styles.container}
    >
      <MapView
        initialRegion={regiao}
        style={styles.mapa}
      >
        {estabelecimentos.map((estabelecimento) => {
          const latitude = coordenada(estabelecimento.latitude)
          const longitude = coordenada(estabelecimento.longitude)
          if (latitude === null || longitude === null) return null

          return (
            <Marker
              key={estabelecimento.id}
              coordinate={{
                latitude,
                longitude,
              }}
              title={estabelecimento.nome}
              description={estabelecimento.endereco}
            />
          )
        })}
      </MapView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    height: 190,
    marginTop: 8,
    overflow: 'hidden',
    borderRadius: 12,
  },
  mapa: {
    flex: 1,
  },
})
