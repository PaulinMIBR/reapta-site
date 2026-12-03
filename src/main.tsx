import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ServicesProvider } from './context/ServicesContext'
import { StoreProvider } from './context/StoreContext'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ServicesProvider>
      <StoreProvider>
        <App />
      </StoreProvider>
    </ServicesProvider>
  </StrictMode>,
)
