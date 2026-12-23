import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initFaserfTheme } from '@faserf/ui-core/theme'
import './index.css'
import App from './App'

initFaserfTheme({ eco: 'app', defaultTheme: 'auto' })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
