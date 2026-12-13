import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/fredoka/latin-500.css'
import '@fontsource/fredoka/latin-600.css'
import './index.css'
import App from './App.tsx'

// Scanner retiré : on libère la place des fichiers qu'il avait téléchargés (~30 Mo)
if ('caches' in window) for (const name of ['ocr-v1', 'dict']) void caches.delete(name)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
