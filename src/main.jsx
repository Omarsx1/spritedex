import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/cazatesoros.css'
import './styles/infinito.css'
import './styles/cofres.css'
import App from './App.jsx'
import { ErrorBoundary } from './components/ErrorBoundary.jsx'
import { LanguageProvider } from './i18n'
import { applyCazatesorosTheme, resolveCazatesorosState, CAZATESOROS_STORAGE_KEY } from './config/cazatesoros'
import { applyInfinitoTheme, resolveInfinitoState, INFINITO_STORAGE_KEY } from './config/infinito'
import { safeStorage } from './utils/safeStorage'

// Arranque del tema de temporada fuera del HTML: la clase la pone index.html antes
// del primer pintado, y esto mantiene el mismo estado si el bundle corre solo.
// Cada tema viste su generacion: Infinito la 4ª, Cazatesoros la 3ª.
if (import.meta.env.DEV) {
  const genPedida = new URLSearchParams(location.search).get('gen')
  let storedCazatesoros = null
  let storedInfinito = null
  try {
    storedCazatesoros = safeStorage.getItem(CAZATESOROS_STORAGE_KEY)
    storedInfinito = safeStorage.getItem(INFINITO_STORAGE_KEY)
  } catch {
    storedCazatesoros = null
    storedInfinito = null
  }
  const infinito = resolveInfinitoState({
    isDev: true,
    search: location.search,
    storedOverride: storedInfinito
  }) && (!genPedida || genPedida === '4')
  const cazatesoros = resolveCazatesorosState({
    isDev: true,
    search: location.search,
    storedOverride: storedCazatesoros
  }) && (!genPedida || genPedida === '3')
  applyInfinitoTheme(infinito)
  applyCazatesorosTheme(cazatesoros && !infinito)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </ErrorBoundary>
  </StrictMode>,
)
