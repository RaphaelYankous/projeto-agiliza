import { Toaster } from 'sonner'
import { useTema } from '../../contexts/TemaContext'

/** Ponto único onde os toasts aparecem, no tema atual. */
export function Notificador() {
  const { tema } = useTema()
  return (
    <Toaster
      theme={tema === 'escuro' ? 'dark' : 'light'}
      position="top-right"
      richColors
      closeButton
      duration={3500}
      offset={76}
      toastOptions={{ style: { fontFamily: 'var(--font-sans)', borderRadius: 'var(--radius-lg)' } }}
    />
  )
}
