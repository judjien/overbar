import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App } from './App'
import '@fontsource-variable/dm-sans'
import './styles.css'

registerSW({ immediate: true })
// Browser bitten, die Trainingsdaten nicht automatisch zu löschen
void navigator.storage?.persist?.()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
