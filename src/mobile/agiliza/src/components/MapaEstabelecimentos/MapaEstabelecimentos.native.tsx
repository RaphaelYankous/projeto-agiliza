import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { router } from 'expo-router'
import MapView, { Marker } from 'react-native-maps'
import { View } from 'react-native'
import type { Posicao } from '@/hooks/useLocalizacao'
import type { EstabelecimentoBusca } from '@/services/estabelecimentoService'
import { espacos, raios } from '@/styles/tema'
import { chaveDosPontos, pontosValidos, regiaoDosPontos } from '@/utils/regiaoMapa'
import { criarEstilos } from '@/styles/criarEstilos'

type Props = {
  estabelecimentos: EstabelecimentoBusca[]
  cliente?: Posicao | null
}

const DURACAO_ANIMACAO = 500

export function MapaEstabelecimentos({ estabelecimentos, cliente }: Props) {
  const styles = useEstilos()
  const pontos = pontosValidos(estabelecimentos)
  const chave = chaveDosPontos(pontos, cliente)
  const regiao = regiaoDosPontos(pontos, cliente)
  const [regiaoInicial] = useState(regiao)

  const [pronto, setPronto] = useState(false)
  const mapa = useRef<MapView>(null)
  const chaveAplicada = useRef(chave)

  const animarAteARegiao = useEffectEvent(() => {
    mapa.current?.animateToRegion(regiao, DURACAO_ANIMACAO)
  })

  useEffect(() => {
    if (!pronto || chaveAplicada.current === chave) return
    chaveAplicada.current = chave
    animarAteARegiao()
  }, [chave, pronto])

  return (
    <View
      accessible
      accessibilityLabel="Mapa dos estabelecimentos"
      style={styles.container}
    >
      <MapView
        ref={mapa}
        initialRegion={regiaoInicial}
        onMapReady={() => setPronto(true)}
        showsUserLocation={!!cliente}
        showsMyLocationButton={false}
        style={styles.mapa}
      >
        {pontos.map(({ estabelecimento, latitude, longitude }) => (
          <Marker
            key={estabelecimento.id}
            coordinate={{ latitude, longitude }}
            title={estabelecimento.nome}
            description={estabelecimento.endereco}
            onCalloutPress={() =>
              router.push({ pathname: '/cliente/estabelecimento/[id]', params: { id: estabelecimento.id } })
            }
          />
        ))}
      </MapView>
    </View>
  )
}

const useEstilos = criarEstilos(() => ({
  container: {
    height: 190,
    marginTop: espacos.sm,
    overflow: 'hidden',
    borderRadius: raios.cartao,
  },
  mapa: {
    flex: 1,
  },
}))
