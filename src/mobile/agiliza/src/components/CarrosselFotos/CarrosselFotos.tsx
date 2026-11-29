import { useCallback, useState } from 'react'
import { FlatList, StyleSheet, Text, useWindowDimensions, View, type FlatListProps } from 'react-native'
import { ImagemComReserva } from '@/components/ImagemComReserva/ImagemComReserva'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'

export type FotoCarrossel = {
  chave: string
  uri: string
}

type CarrosselFotosProps = {
  fotos: FotoCarrossel[]
  nome: string
}

const TAMANHO_ICONE = 56
const VISIBILIDADE = { itemVisiblePercentThreshold: 50 }

export function CarrosselFotos({ fotos, nome }: CarrosselFotosProps) {
  const janela = useWindowDimensions()
  const [larguraMedida, setLarguraMedida] = useState<number>()
  const [indice, setIndice] = useState(0)
  const largura = larguraMedida ?? janela.width - espacos.md * 2
  const total = fotos.length
  const posicao = Math.min(indice, Math.max(total - 1, 0))

  const aoMudarVisiveis = useCallback<NonNullable<FlatListProps<FotoCarrossel>['onViewableItemsChanged']>>(
    ({ viewableItems }) => {
      const visivel = viewableItems[0]?.index
      if (visivel != null) setIndice(visivel)
    },
    [],
  )

  return (
    <View
      testID="carrossel-fotos"
      style={styles.moldura}
      onLayout={(evento) => setLarguraMedida(evento.nativeEvent.layout.width)}
    >
      {total === 0 ? (
        <ImagemComReserva uri={null} rotulo={`Foto de ${nome}`} tamanhoIcone={TAMANHO_ICONE} />
      ) : (
        <FlatList
          testID="carrossel-lista"
          data={fotos}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(foto) => foto.chave}
          getItemLayout={(_, item) => ({ length: largura, offset: largura * item, index: item })}
          viewabilityConfig={VISIBILIDADE}
          onViewableItemsChanged={aoMudarVisiveis}
          style={styles.lista}
          renderItem={({ item, index }) => (
            <View testID="carrossel-slide" style={[styles.slide, { width: largura }]}>
              <ImagemComReserva
                uri={item.uri}
                rotulo={`Foto ${index + 1} de ${total} de ${nome}`}
                tamanhoIcone={TAMANHO_ICONE}
                style={styles.imagem}
              />
            </View>
          )}
        />
      )}
      {total >= 2 ? (
        <View style={styles.indicador} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={styles.indicadorTexto}>{`${posicao + 1} de ${total}`}</Text>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  moldura: {
    aspectRatio: 16 / 9,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: raios.cartao,
    backgroundColor: cores.coralClaro,
  },
  lista: {
    alignSelf: 'stretch',
  },
  slide: {
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagem: {
    width: '100%',
    height: '100%',
  },
  indicador: {
    position: 'absolute',
    right: espacos.sm,
    bottom: espacos.sm,
    paddingHorizontal: espacos.sm,
    paddingVertical: 2,
    borderRadius: raios.cartao,
    backgroundColor: cores.sobreposicao,
  },
  indicadorTexto: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.pequeno,
    color: cores.branco,
  },
})
