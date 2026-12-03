import { Modal, Text, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { GestureViewer, useGestureViewerState } from 'react-native-gesture-image-viewer'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BotaoIcone } from '@/components/BotaoIcone/BotaoIcone'
import type { FotoCarrossel } from '@/components/CarrosselFotos/CarrosselFotos'
import { ImagemComReserva } from '@/components/ImagemComReserva/ImagemComReserva'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

type GaleriaAmpliadaProps = {
  fotos: FotoCarrossel[]
  nome: string
  indiceInicial: number | null
  aoFechar: (indice: number) => void
  aoFalhar: (uri: string) => void
}

const TAMANHO_ICONE = 72

export function GaleriaAmpliada({ fotos, nome, indiceInicial, aoFechar, aoFalhar }: GaleriaAmpliadaProps) {
  const styles = useEstilos()
  const { currentIndex } = useGestureViewerState()
  const { top } = useSafeAreaInsets()
  const total = fotos.length
  const posicao = Math.min(Math.max(currentIndex, 0), Math.max(total - 1, 0))
  const aberta = indiceInicial !== null

  function fechar() {
    aoFechar(posicao)
  }

  return (
    <Modal visible={aberta} animationType="fade" statusBarTranslucent onRequestClose={fechar}>
      {aberta ? (
        <GestureHandlerRootView style={styles.fundo}>
          <GestureViewer
            data={fotos}
            initialIndex={indiceInicial}
            onDismiss={fechar}
            renderItem={(foto, indice) => (
              <ImagemComReserva
                uri={foto.uri}
                rotulo={`Foto ${indice + 1} de ${total} de ${nome}`}
                tamanhoIcone={TAMANHO_ICONE}
                contentFit="contain"
                aoFalhar={() => aoFalhar(foto.uri)}
                style={styles.imagem}
              />
            )}
          />
          <View style={[styles.topo, { paddingTop: top + espacos.sm }]} pointerEvents="box-none">
            <View style={styles.lateral} />
            {total >= 2 ? <Text style={styles.contador}>{`${posicao + 1} de ${total}`}</Text> : null}
            <View style={[styles.lateral, styles.direita]}>
              <BotaoIcone icone="fechar" rotulo="Fechar" onPress={fechar} />
            </View>
          </View>
        </GestureHandlerRootView>
      ) : null}
    </Modal>
  )
}

const useEstilos = criarEstilos((cores) => ({
  fundo: {
    flex: 1,
    backgroundColor: cores.preto,
  },
  imagem: {
    width: '100%',
    height: '100%',
  },
  topo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: espacos.md,
  },
  lateral: {
    flex: 1,
  },
  direita: {
    alignItems: 'flex-end',
  },
  contador: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.branco,
  },
}))
