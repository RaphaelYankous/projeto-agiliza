import * as Haptics from 'expo-haptics'
import { Platform } from 'react-native'

// Feedback tátil discreto. Na web (e se o aparelho não suportar) não faz nada.
const ativo = Platform.OS === 'ios' || Platform.OS === 'android'

function seguro(acao: () => Promise<void>) {
  if (!ativo) return
  acao().catch(() => {})
}

export const haptics = {
  toque: () => seguro(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  selecao: () => seguro(() => Haptics.selectionAsync()),
  sucesso: () => seguro(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  erro: () => seguro(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
}
