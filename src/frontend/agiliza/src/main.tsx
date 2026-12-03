import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App.tsx'
import { TemaProvider } from './contexts/TemaProvider'
import { Notificador } from './components/Notificador'
import { MotionConfig } from 'motion/react'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TemaProvider>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
      <Notificador />
    </TemaProvider>
  </StrictMode>,
)