import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import theme from '../theme.config.json'
import { applyTheme } from './theme/themeVars.js'
import { StoreProvider } from './store/StoreContext.jsx'
import App from './App.jsx'
import './index.css'

applyTheme(theme)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
)

// Re-apply instantly when theme.config.json changes (dashboard / manual edits).
if (import.meta.hot) {
  import.meta.hot.accept('../theme.config.json', (mod) => mod && applyTheme(mod.default))
}
