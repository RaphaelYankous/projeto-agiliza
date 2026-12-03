import { useCallback, useRef, useState } from 'react'
import { FlatList, Pressable, Text, useWindowDimensions, View, type FlatListProps } from 'react-native'
import { GaleriaAmpliada } from '@/components/GaleriaAmpliada/GaleriaAmpliada'
import { CapaIniciais, useTomDaCapa } from '@/components/CapaIniciais/CapaIniciais'
import { ImagemComReserva } from '@/components/ImagemComReserva/ImagemComReserva'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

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
  const styles = useEstilos()
  const tom = useTomDaCapa(nome)
  const janela = useWindowDimensions()
  const [larguraMedida, setLarguraMedida] = useState<number>()
  const [indice, setIndice] = useState(0)
  const [aberta, setAberta] = useState<number | null>(null)
  const [falhas, setFalhas] = useState<ReadonlySet<string>>(new Set())
  const lista = useRef<FlatList<FotoCarrossel>>(null)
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

  function registrarFalha(uri: string) {
    setFalhas((atuais) => (atuais.has(uri) ? atuais : new Set(atuais).add(uri)))
  }

  function fechar(ultima: number) {
    setAberta(null)
    setIndice(ultima)
    lista.current?.scrollToIndex({ index: ultima, animated: false })
  }

  return (
    <View
      testID="carrossel-fotos"
      style={[styles.moldura, total === 0 && { backgroundColor: tom.fundo }]}
      onLayout={(evento) => setLarguraMedida(evento.nativeEvent.layout.width)}
    >
      {total === 0 ? (
        <ImagemComReserva
          uri={null}
          rotulo={`Foto de ${nome}`}
          tamanhoIcone={TAMANHO_ICONE}
          reserva={<CapaIniciais nome={nome} tamanho={40} />}
        />
      ) : (
        <FlatList
          ref={lista}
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
          renderItem={({ item, index }) =>
            falhas.has(item.uri) ? (
              <View testID="carrossel-slide" style={[styles.slide, { width: largura }]}>
                <ImagemComReserva uri={null} rotulo="" tamanhoIcone={TAMANHO_ICONE} />
              </View>
            ) : (
              <Pressable
                testID="carrossel-slide"
                accessible
                accessibilityRole="image"
                accessibilityLabel={`Foto ${index + 1} de ${total} de ${nome}`}
                accessibilityHint="Abre a foto em tela cheia"
                onPress={() => setAberta(index)}
                style={[styles.slide, { width: largura }]}
              >
                <View style={styles.imagem} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                  <ImagemComReserva
                    uri={item.uri}
                    rotulo={`Foto ${index + 1} de ${total} de ${nome}`}
                    tamanhoIcone={TAMANHO_ICONE}
                    aoFalhar={() => registrarFalha(item.uri)}
                    style={styles.imagem}
                  />
                </View>
              </Pressable>
            )
          }
        />
      )}
      <GaleriaAmpliada
        fotos={fotos}
        nome={nome}
        indiceInicial={aberta}
        aoFechar={fechar}
        aoFalhar={registrarFalha}
      />
      {total >= 2 ? (
        <View style={styles.indicador} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={styles.indicadorTexto}>{`${posicao + 1} de ${total}`}</Text>
        </View>
      ) : null}
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  moldura: {
    aspectRatio: 16 / 9,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: raios.cartao,
    backgroundColor: cores.neutro,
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
}))
