import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet'
import { useEffect, useRef, type ReactNode } from 'react'
import { BackHandler, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { cores, espacos, raios } from '@/styles/tema'

type PainelInferiorProps = {
  visivel: boolean
  aoFechar: () => void
  children: ReactNode
}

function FundoEscurecido(props: BottomSheetBackdropProps) {
  return <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} pressBehavior="close" />
}

export function PainelInferior({ visivel, aoFechar, children }: PainelInferiorProps) {
  const painelRef = useRef<BottomSheetModal>(null)
  const abertoRef = useRef(false)
  const { bottom } = useSafeAreaInsets()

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
      aoFechar()
      return true
    })
    return () => assinatura.remove()
  }, [visivel, aoFechar])

  return (
    <BottomSheetModal
      ref={painelRef}
      enableDynamicSizing
      enablePanDownToClose
      backdropComponent={FundoEscurecido}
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

const styles = StyleSheet.create({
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
})
