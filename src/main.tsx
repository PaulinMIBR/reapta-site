import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ServicesProvider } from './context/ServicesContext'
import { StoreProvider } from './context/StoreContext'
import './index.css'
import { reloadOnce } from './lib/staleChunk'

// Arquivo de página de uma versão antiga do site (aba aberta antes de publicar): recarrega uma vez.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnce()) event.preventDefault()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ServicesProvider>
      <StoreProvider>
        <App />
      </StoreProvider>
    </ServicesProvider>
  </StrictMode>,
)
