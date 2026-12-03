import { Image } from 'expo-image'
import { Pressable, View } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { urlFotoGaleria, type FotoGaleria } from '@/services/galeriaService'
import { espacos, raios } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type GaleriaFotosProps = {
  estabelecimentoId: string
  fotos: FotoGaleria[]
  desabilitado?: boolean
  aoRemover?: (foto: FotoGaleria, posicao: number) => void
}

export function GaleriaFotos({ estabelecimentoId, fotos, desabilitado = false, aoRemover }: GaleriaFotosProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <View style={styles.grade}>
      {fotos.map((foto, indice) => {
        const posicao = indice + 1
        return (
          <View key={foto.id} style={styles.item}>
            <Image
              source={{ uri: urlFotoGaleria(estabelecimentoId, foto.id) }}
              accessible
              accessibilityRole="image"
              accessibilityLabel={`Foto ${posicao} de ${fotos.length}`}
              contentFit="cover"
              style={styles.foto}
            />
            {aoRemover && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remover foto ${posicao}`}
                accessibilityState={{ disabled: desabilitado }}
                disabled={desabilitado}
                hitSlop={6}
                onPress={() => aoRemover(foto, posicao)}
                style={({ pressed }) => [
                  styles.remover,
                  desabilitado && styles.desabilitado,
                  pressed && styles.pressionado,
                ]}
              >
                <Icone nome="lixeira" cor={cores.branco} tamanho={18} />
              </Pressable>
            )}
          </View>
        )
      })}
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: espacos.md,
  },
  item: {
    position: 'relative',
    width: '48%',
    aspectRatio: 1,
    borderRadius: raios.cartao,
    overflow: 'hidden',
    backgroundColor: cores.neutro,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  foto: {
    width: '100%',
    height: '100%',
  },
  remover: {
    position: 'absolute',
    top: espacos.sm,
    right: espacos.sm,
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: cores.perigo,
  },
  pressionado: {
    backgroundColor: cores.perigoEscuro,
    transform: [{ scale: 0.95 }],
  },
  desabilitado: {
    opacity: 0.5,
  },
}))
