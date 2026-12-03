import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import Animated, { FadeInUp, FadeOutUp, LinearTransition } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Icone, type NomeIcone } from '@/components/Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { haptics } from '@/utils/haptics'
import { ToastContext, type TipoToast } from './ToastContext'

type Toast = { id: number; mensagem: string; tipo: TipoToast }

const DURACAO_MS = 3200
const ICONE: Record<TipoToast, NomeIcone> = { sucesso: 'confirmar', erro: 'atencao', info: 'informacao' }

/** Avisos rápidos no topo da tela, com animação e feedback tátil. Somem sozinhos. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const styles = useEstilos()
  const insets = useSafeAreaInsets()
  const [toasts, setToasts] = useState<Toast[]>([])
  const proximoId = useRef(0)

  const remover = useCallback((id: number) => setToasts((atuais) => atuais.filter((item) => item.id !== id)), [])

  const mostrar = useCallback((mensagem: string, tipo: TipoToast = 'sucesso') => {
    const id = ++proximoId.current
    if (tipo === 'sucesso') haptics.sucesso()
    else if (tipo === 'erro') haptics.erro()
    setToasts((atuais) => [...atuais.slice(-2), { id, mensagem, tipo }])
    setTimeout(() => remover(id), DURACAO_MS)
  }, [remover])

  const valor = useMemo(() => ({ mostrar }), [mostrar])

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <View pointerEvents="box-none" style={[styles.camada, { top: insets.top + espacos.sm }]}>
        {toasts.map((toast) => (
          <Animated.View key={toast.id} entering={FadeInUp.springify().damping(18)} exiting={FadeOutUp.duration(180)} layout={LinearTransition}>
            <Pressable
              onPress={() => remover(toast.id)}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              style={[styles.toast, styles[toast.tipo]]}
            >
              <View style={[styles.icone, styles[`icone_${toast.tipo}`]]}>
                <Icone nome={ICONE[toast.tipo]} tamanho={16} cor="#ffffff" />
              </View>
              <Text style={styles.texto}>{toast.mensagem}</Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </ToastContext.Provider>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  camada: { position: 'absolute', left: espacos.md, right: espacos.md, gap: espacos.sm, zIndex: 1000 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    paddingVertical: 12,
    paddingHorizontal: espacos.md,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    ...sombras.forte,
  },
  sucesso: {},
  erro: { borderColor: cores.perigo },
  info: {},
  icone: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  icone_sucesso: { backgroundColor: cores.sucesso },
  icone_erro: { backgroundColor: cores.perigo },
  icone_info: { backgroundColor: cores.marca },
  texto: { flex: 1, fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.texto },
}))
