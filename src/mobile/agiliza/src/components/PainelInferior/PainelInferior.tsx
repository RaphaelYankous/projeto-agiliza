import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet'
import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import { BackHandler } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { espacos, raios } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

type PainelInferiorProps = {
  visivel: boolean
  aoFechar: () => void
  bloqueado?: boolean
  children: ReactNode
}

export function PainelInferior({ visivel, aoFechar, bloqueado = false, children }: PainelInferiorProps) {
  const styles = useEstilos()
  const painelRef = useRef<BottomSheetModal>(null)
  const abertoRef = useRef(false)
  const { bottom } = useSafeAreaInsets()

  const fundoEscurecido = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior={bloqueado ? 'none' : 'close'}
      />
    ),
    [bloqueado],
  )

  useEffect(() => {
    if (visivel && !abertoRef.current) {
      abertoRef.current = true
      painelRef.current?.present()
    }
    if (!visivel && abertoRef.current) painelRef.current?.dismiss()
  }, [visivel])

  const aoDispensar = () => {
    abertoRef.current = false
    aoFechar()
  }

  useEffect(() => {
    if (!visivel) return
    const assinatura = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!bloqueado) aoFechar()
      return true
    })
    return () => assinatura.remove()
  }, [visivel, aoFechar, bloqueado])

  return (
    <BottomSheetModal
      ref={painelRef}
      enableDynamicSizing
      enablePanDownToClose={!bloqueado}
      backdropComponent={fundoEscurecido}
      backgroundStyle={styles.fundo}
      handleIndicatorStyle={styles.alca}
      onDismiss={aoDispensar}
    >
      <BottomSheetView style={[styles.conteudo, { paddingBottom: bottom + espacos.md }]}>
        {children}
      </BottomSheetView>
    </BottomSheetModal>
  )
}

const useEstilos = criarEstilos((cores) => ({
  fundo: {
    backgroundColor: cores.superficie,
    borderTopLeftRadius: raios.cartao,
    borderTopRightRadius: raios.cartao,
  },
  alca: {
    backgroundColor: cores.borda,
  },
  conteudo: {
    paddingHorizontal: espacos.md,
    paddingTop: espacos.sm,
  },
}))
